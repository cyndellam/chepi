"""
Concrete repositories for each entity.
Each class extends BaseRepository and adds entity-specific query methods.
The service layer is the only consumer of these classes.
"""
from __future__ import annotations
from typing import Optional, Sequence

from sqlalchemy import func
from sqlalchemy.orm import Session, selectinload

from app.repositories.base import BaseRepository
from app.models.entities import Project, Folder, Submodule, Link
from app.schemas.schemas import SearchFilters


# ─────────────────────────────── Project ────────────────────────────────

class ProjectRepository(BaseRepository[Project]):
    def __init__(self, db: Session) -> None:
        super().__init__(Project, db)

    def get_all_with_counts(self) -> list[dict]:
        """Returns projects annotated with folder_count and link_count."""
        rows = (
            self._db.query(
                Project,
                func.count(Folder.id.distinct()).label("folder_count"),
                func.count(Link.id.distinct()).label("link_count"),
            )
            .outerjoin(Folder, Folder.project_id == Project.id)
            .outerjoin(Link, Link.project_id == Project.id)
            .group_by(Project.id)
            .all()
        )
        result = []
        for project, folder_count, link_count in rows:
            result.append({
                "id": project.id,
                "name": project.name,
                "description": project.description,
                "folder_count": folder_count,
                "link_count": link_count,
            })
        return result


# ─────────────────────────────── Folder ─────────────────────────────────

class FolderRepository(BaseRepository[Folder]):
    def __init__(self, db: Session) -> None:
        super().__init__(Folder, db)

    def get_by_project(self, project_id: int) -> Sequence[Folder]:
        return (
            self._db.query(Folder)
            .filter(Folder.project_id == project_id)
            .order_by(Folder.id)
            .all()
        )

    def get_all_with_project_name(self) -> list[dict]:
        rows = (
            self._db.query(Folder, Project.name.label("project_name"))
            .join(Project, Project.id == Folder.project_id)
            .order_by(Folder.project_id, Folder.id)
            .all()
        )
        result = []
        for folder, project_name in rows:
            result.append({
                "id": folder.id,
                "project_id": folder.project_id,
                "project_name": project_name,
                "name": folder.name,
                "is_default": folder.is_default,
            })
        return result

    def create_bulk(self, folders: list[Folder]) -> list[Folder]:
        self._db.add_all(folders)
        self._db.flush()
        return folders


# ─────────────────────────────── Submodule ──────────────────────────────

class SubmoduleRepository(BaseRepository[Submodule]):
    def __init__(self, db: Session) -> None:
        super().__init__(Submodule, db)

    def get_by_name(self, name: str) -> Optional[Submodule]:
        return self._db.query(Submodule).filter(Submodule.name == name).first()

    def get_all_with_link_count(self) -> list[dict]:
        rows = (
            self._db.query(
                Submodule,
                func.count(Link.id).label("link_count"),
            )
            .outerjoin(Link, Link.submodule_id == Submodule.id)
            .group_by(Submodule.id)
            .all()
        )
        return [
            {"id": s.id, "name": s.name, "link_count": count}
            for s, count in rows
        ]


# ─────────────────────────────── Link ───────────────────────────────────

class LinkRepository(BaseRepository[Link]):
    def __init__(self, db: Session) -> None:
        super().__init__(Link, db)

    def search(self, filters: SearchFilters) -> list[dict]:
        """
        Advanced search with accumulative AND filters.
        Returns denormalized dicts with project/folder/submodule names.
        """
        query = (
            self._db.query(
                Link,
                Project.name.label("project_name"),
                Folder.name.label("folder_name"),
                Submodule.name.label("submodule_name"),
            )
            .join(Project, Project.id == Link.project_id)
            .join(Folder, Folder.id == Link.folder_id)
            .outerjoin(Submodule, Submodule.id == Link.submodule_id)
        )

        # ── Accumulative AND filters ──────────────────────────────────
        if filters.project_id is not None:
            query = query.filter(Link.project_id == filters.project_id)

        if filters.folder_id is not None:
            query = query.filter(Link.folder_id == filters.folder_id)

        if filters.has_submodule is True:
            query = query.filter(Link.submodule_id.isnot(None))
        elif filters.has_submodule is False:
            query = query.filter(Link.submodule_id.is_(None))

        if filters.submodule_text:
            query = query.filter(
                Submodule.name.ilike(f"%{filters.submodule_text}%")
            )

        if filters.link_text:
            pattern = f"%{filters.link_text}%"
            query = query.filter(
                Link.name.ilike(pattern) | Link.description.ilike(pattern)
            )

        rows = query.order_by(Link.id).all()
        return [
            {
                "id": link.id,
                "project_id": link.project_id,
                "folder_id": link.folder_id,
                "submodule_id": link.submodule_id,
                "name": link.name,
                "url": link.url,
                "description": link.description,
                "project_name": project_name,
                "folder_name": folder_name,
                "submodule_name": submodule_name,
            }
            for link, project_name, folder_name, submodule_name in rows
        ]

    def get_all_with_names(self) -> list[dict]:
        return self.search(SearchFilters())
