"""
Dependency Injection wiring.

FastAPI's Depends() system is used to assemble the full dependency graph:
  DB Session → Repositories → Services → Routers

This module is the single composition root for all service/repository bindings.
Routers import ONLY from here, never from services or repositories directly.
"""
from fastapi import Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.repositories.repositories import (
    ProjectRepository,
    FolderRepository,
    SubmoduleRepository,
    LinkRepository,
)
from app.services.services import (
    ProjectService,
    FolderService,
    SubmoduleService,
    LinkService,
)


# ── Repository factories ──────────────────────────────────────────────────

def get_project_repo(db: Session = Depends(get_db)) -> ProjectRepository:
    return ProjectRepository(db)


def get_folder_repo(db: Session = Depends(get_db)) -> FolderRepository:
    return FolderRepository(db)


def get_submodule_repo(db: Session = Depends(get_db)) -> SubmoduleRepository:
    return SubmoduleRepository(db)


def get_link_repo(db: Session = Depends(get_db)) -> LinkRepository:
    return LinkRepository(db)


# ── Service factories ─────────────────────────────────────────────────────

def get_project_service(
    project_repo: ProjectRepository = Depends(get_project_repo),
    folder_repo: FolderRepository = Depends(get_folder_repo),
) -> ProjectService:
    return ProjectService(project_repo, folder_repo)


def get_folder_service(
    folder_repo: FolderRepository = Depends(get_folder_repo),
    project_repo: ProjectRepository = Depends(get_project_repo),
) -> FolderService:
    return FolderService(folder_repo, project_repo)


def get_submodule_service(
    submodule_repo: SubmoduleRepository = Depends(get_submodule_repo),
) -> SubmoduleService:
    return SubmoduleService(submodule_repo)


def get_link_service(
    link_repo: LinkRepository = Depends(get_link_repo),
    project_repo: ProjectRepository = Depends(get_project_repo),
    folder_repo: FolderRepository = Depends(get_folder_repo),
    submodule_repo: SubmoduleRepository = Depends(get_submodule_repo),
) -> LinkService:
    return LinkService(link_repo, project_repo, folder_repo, submodule_repo)
