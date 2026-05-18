"""
Service layer — Business Logic.

Services orchestrate repositories, enforce business rules, and are the ONLY
layer that knows both repositories and schemas. Routers only call services.

Key business rule implemented here:
  ProjectService.create() → auto-creates 5 default folders via FolderService.
"""
from __future__ import annotations

from fastapi import HTTPException, status

from app.models.entities import Project, Folder, Submodule, Link
from app.repositories.repositories import (
    ProjectRepository,
    FolderRepository,
    SubmoduleRepository,
    LinkRepository,
)
from app.schemas.schemas import (
    ProjectCreate, ProjectUpdate, ProjectOut,
    FolderCreate, FolderUpdate, FolderOut,
    SubmoduleCreate, SubmoduleUpdate, SubmoduleOut,
    LinkCreate, LinkUpdate, LinkOut,
    SearchFilters,
)

DEFAULT_FOLDERS = [
    "Documentación recibida",
    "Documento funcional",
    "Desarrollo",
    "Matrices e imágenes",
    "Documentación descartada",
]


# ─────────────────────────────── ProjectService ──────────────────────────

class ProjectService:
    """Handles project CRUD and auto-initialises default folders on creation."""

    def __init__(
        self,
        project_repo: ProjectRepository,
        folder_repo: FolderRepository,
    ) -> None:
        self._projects = project_repo
        self._folders = folder_repo

    def get_all(self) -> list[ProjectOut]:
        rows = self._projects.get_all_with_counts()
        return [ProjectOut(**row) for row in rows]

    def get_by_id(self, project_id: int) -> ProjectOut:
        project = self._projects.get_by_id(project_id)
        if not project:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Proyecto no encontrado.")
        return ProjectOut.model_validate(project)

    def create(self, data: ProjectCreate) -> ProjectOut:
        """
        Business Rule: creates the project AND the 5 default folders
        inside a single atomic transaction.
        """
        project = self._projects.create(Project(**data.model_dump()))

        # Auto-initialise default folders ─────────────────────────────────
        default_folders = [
            Folder(project_id=project.id, name=name, is_default=True)
            for name in DEFAULT_FOLDERS
        ]
        self._folders.create_bulk(default_folders)

        self._projects.commit()
        return ProjectOut.model_validate(project)

    def update(self, project_id: int, data: ProjectUpdate) -> ProjectOut:
        project = self._projects.get_by_id(project_id)
        if not project:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Proyecto no encontrado.")
        updated = self._projects.update(project, data.model_dump(exclude_none=True))
        self._projects.commit()
        return ProjectOut.model_validate(updated)

    def delete(self, project_id: int) -> None:
        project = self._projects.get_by_id(project_id)
        if not project:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Proyecto no encontrado.")
        self._projects.delete(project)
        self._projects.commit()


# ─────────────────────────────── FolderService ───────────────────────────

class FolderService:
    def __init__(
        self,
        folder_repo: FolderRepository,
        project_repo: ProjectRepository,
    ) -> None:
        self._folders = folder_repo
        self._projects = project_repo

    def get_all(self, project_id: int | None = None) -> list[FolderOut]:
        if project_id is not None:
            rows = self._folders.get_by_project(project_id)
            return [FolderOut.model_validate(f) for f in rows]
        rows = self._folders.get_all_with_project_name()
        return [FolderOut(**row) for row in rows]

    def get_by_id(self, folder_id: int) -> FolderOut:
        folder = self._folders.get_by_id(folder_id)
        if not folder:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Carpeta no encontrada.")
        return FolderOut.model_validate(folder)

    def create(self, data: FolderCreate) -> FolderOut:
        if not self._projects.get_by_id(data.project_id):
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Proyecto no encontrado.")
        folder = self._folders.create(
            Folder(project_id=data.project_id, name=data.name, is_default=False)
        )
        self._folders.commit()
        return FolderOut.model_validate(folder)

    def update(self, folder_id: int, data: FolderUpdate) -> FolderOut:
        folder = self._folders.get_by_id(folder_id)
        if not folder:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Carpeta no encontrada.")
        updated = self._folders.update(folder, {"name": data.name})
        self._folders.commit()
        return FolderOut.model_validate(updated)

    def delete(self, folder_id: int) -> None:
        folder = self._folders.get_by_id(folder_id)
        if not folder:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Carpeta no encontrada.")
        self._folders.delete(folder)
        self._folders.commit()


# ─────────────────────────────── SubmoduleService ────────────────────────

class SubmoduleService:
    def __init__(self, submodule_repo: SubmoduleRepository) -> None:
        self._submodules = submodule_repo

    def get_all(self) -> list[SubmoduleOut]:
        rows = self._submodules.get_all_with_link_count()
        return [SubmoduleOut(**row) for row in rows]

    def get_by_id(self, submodule_id: int) -> SubmoduleOut:
        submodule = self._submodules.get_by_id(submodule_id)
        if not submodule:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Submódulo no encontrado.")
        return SubmoduleOut.model_validate(submodule)

    def create(self, data: SubmoduleCreate) -> SubmoduleOut:
        if self._submodules.get_by_name(data.name):
            raise HTTPException(status.HTTP_409_CONFLICT, f"El submódulo '{data.name}' ya existe.")
        submodule = self._submodules.create(Submodule(name=data.name))
        self._submodules.commit()
        return SubmoduleOut.model_validate(submodule)

    def update(self, submodule_id: int, data: SubmoduleUpdate) -> SubmoduleOut:
        submodule = self._submodules.get_by_id(submodule_id)
        if not submodule:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Submódulo no encontrado.")
        existing = self._submodules.get_by_name(data.name)
        if existing and existing.id != submodule_id:
            raise HTTPException(status.HTTP_409_CONFLICT, f"Ya existe un submódulo con el nombre '{data.name}'.")
        updated = self._submodules.update(submodule, {"name": data.name})
        self._submodules.commit()
        return SubmoduleOut.model_validate(updated)

    def delete(self, submodule_id: int) -> None:
        submodule = self._submodules.get_by_id(submodule_id)
        if not submodule:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Submódulo no encontrado.")
        self._submodules.delete(submodule)
        self._submodules.commit()


# ─────────────────────────────── LinkService ─────────────────────────────

class LinkService:
    def __init__(
        self,
        link_repo: LinkRepository,
        project_repo: ProjectRepository,
        folder_repo: FolderRepository,
        submodule_repo: SubmoduleRepository,
    ) -> None:
        self._links = link_repo
        self._projects = project_repo
        self._folders = folder_repo
        self._submodules = submodule_repo

    def search(self, filters: SearchFilters) -> list[LinkOut]:
        rows = self._links.search(filters)
        return [LinkOut(**row) for row in rows]

    def get_all(self) -> list[LinkOut]:
        return self.search(SearchFilters())

    def get_by_id(self, link_id: int) -> LinkOut:
        link = self._links.get_by_id(link_id)
        if not link:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Link no encontrado.")
        return LinkOut.model_validate(link)

    def _validate_relations(
        self, project_id: int, folder_id: int, submodule_id: int | None
    ) -> None:
        if not self._projects.get_by_id(project_id):
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Proyecto no encontrado.")
        folder = self._folders.get_by_id(folder_id)
        if not folder:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Carpeta no encontrada.")
        if folder.project_id != project_id:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_ENTITY,
                "La carpeta no pertenece al proyecto indicado.",
            )
        if submodule_id and not self._submodules.get_by_id(submodule_id):
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Submódulo no encontrado.")

    def create(self, data: LinkCreate) -> LinkOut:
        self._validate_relations(data.project_id, data.folder_id, data.submodule_id)
        link = self._links.create(Link(**data.model_dump()))
        self._links.commit()
        rows = self._links.search(SearchFilters(project_id=data.project_id))
        created = next((r for r in rows if r["id"] == link.id), None)
        return LinkOut(**created) if created else LinkOut.model_validate(link)

    def update(self, link_id: int, data: LinkUpdate) -> LinkOut:
        link = self._links.get_by_id(link_id)
        if not link:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Link no encontrado.")
        patch = data.model_dump(exclude_none=True)
        self._links.update(link, patch)
        self._links.commit()
        rows = self._links.search(SearchFilters())
        updated = next((r for r in rows if r["id"] == link_id), None)
        return LinkOut(**updated) if updated else self.get_by_id(link_id)

    def delete(self, link_id: int) -> None:
        link = self._links.get_by_id(link_id)
        if not link:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Link no encontrado.")
        self._links.delete(link)
        self._links.commit()
