"""
FastAPI Routers — one per entity + search endpoint.
Routers are thin: they only validate HTTP concerns and delegate to services.
"""
from __future__ import annotations
from typing import Optional

from fastapi import APIRouter, Depends, status

from app.dependencies import (
    get_project_service, get_folder_service,
    get_submodule_service, get_link_service,
)
from app.services.services import (
    ProjectService, FolderService, SubmoduleService, LinkService,
)
from app.schemas.schemas import (
    ProjectCreate, ProjectUpdate, ProjectOut,
    FolderCreate, FolderUpdate, FolderOut,
    SubmoduleCreate, SubmoduleUpdate, SubmoduleOut,
    LinkCreate, LinkUpdate, LinkOut,
    SearchFilters,
)


# ─────────────────────────────── /projects ───────────────────────────────

projects_router = APIRouter(prefix="/projects", tags=["Projects"])


@projects_router.get("/", response_model=list[ProjectOut])
def list_projects(service: ProjectService = Depends(get_project_service)):
    return service.get_all()


@projects_router.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: int, service: ProjectService = Depends(get_project_service)):
    return service.get_by_id(project_id)


@projects_router.post("/", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(data: ProjectCreate, service: ProjectService = Depends(get_project_service)):
    """Creates the project AND auto-initialises the 5 default folders."""
    return service.create(data)


@projects_router.patch("/{project_id}", response_model=ProjectOut)
def update_project(project_id: int, data: ProjectUpdate, service: ProjectService = Depends(get_project_service)):
    return service.update(project_id, data)


@projects_router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, service: ProjectService = Depends(get_project_service)):
    service.delete(project_id)


# ─────────────────────────────── /folders ────────────────────────────────

folders_router = APIRouter(prefix="/folders", tags=["Folders"])


@folders_router.get("/", response_model=list[FolderOut])
def list_folders(
    project_id: Optional[int] = None,
    service: FolderService = Depends(get_folder_service),
):
    return service.get_all(project_id=project_id)


@folders_router.get("/{folder_id}", response_model=FolderOut)
def get_folder(folder_id: int, service: FolderService = Depends(get_folder_service)):
    return service.get_by_id(folder_id)


@folders_router.post("/", response_model=FolderOut, status_code=status.HTTP_201_CREATED)
def create_folder(data: FolderCreate, service: FolderService = Depends(get_folder_service)):
    return service.create(data)


@folders_router.patch("/{folder_id}", response_model=FolderOut)
def update_folder(folder_id: int, data: FolderUpdate, service: FolderService = Depends(get_folder_service)):
    return service.update(folder_id, data)


@folders_router.delete("/{folder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_folder(folder_id: int, service: FolderService = Depends(get_folder_service)):
    service.delete(folder_id)


# ─────────────────────────────── /submodules ─────────────────────────────

submodules_router = APIRouter(prefix="/submodules", tags=["Submodules"])


@submodules_router.get("/", response_model=list[SubmoduleOut])
def list_submodules(service: SubmoduleService = Depends(get_submodule_service)):
    return service.get_all()


@submodules_router.get("/{submodule_id}", response_model=SubmoduleOut)
def get_submodule(submodule_id: int, service: SubmoduleService = Depends(get_submodule_service)):
    return service.get_by_id(submodule_id)


@submodules_router.post("/", response_model=SubmoduleOut, status_code=status.HTTP_201_CREATED)
def create_submodule(data: SubmoduleCreate, service: SubmoduleService = Depends(get_submodule_service)):
    return service.create(data)


@submodules_router.patch("/{submodule_id}", response_model=SubmoduleOut)
def update_submodule(submodule_id: int, data: SubmoduleUpdate, service: SubmoduleService = Depends(get_submodule_service)):
    return service.update(submodule_id, data)


@submodules_router.delete("/{submodule_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_submodule(submodule_id: int, service: SubmoduleService = Depends(get_submodule_service)):
    service.delete(submodule_id)


# ─────────────────────────────── /links ──────────────────────────────────

links_router = APIRouter(prefix="/links", tags=["Links"])


@links_router.get("/", response_model=list[LinkOut])
def list_links(service: LinkService = Depends(get_link_service)):
    return service.get_all()


@links_router.get("/{link_id}", response_model=LinkOut)
def get_link(link_id: int, service: LinkService = Depends(get_link_service)):
    return service.get_by_id(link_id)


@links_router.post("/", response_model=LinkOut, status_code=status.HTTP_201_CREATED)
def create_link(data: LinkCreate, service: LinkService = Depends(get_link_service)):
    return service.create(data)


@links_router.patch("/{link_id}", response_model=LinkOut)
def update_link(link_id: int, data: LinkUpdate, service: LinkService = Depends(get_link_service)):
    return service.update(link_id, data)


@links_router.delete("/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_link(link_id: int, service: LinkService = Depends(get_link_service)):
    service.delete(link_id)


# ─────────────────────────────── /search ─────────────────────────────────

search_router = APIRouter(prefix="/search", tags=["Search"])


@search_router.post("/links", response_model=list[LinkOut])
def search_links(filters: SearchFilters, service: LinkService = Depends(get_link_service)):
    """
    Advanced search with accumulative AND filters:
    - project_id, folder_id (cascading)
    - has_submodule (True/False/null)
    - submodule_text (ILIKE match on submodule name)
    - link_text (ILIKE match on link name OR description)
    """
    return service.search(filters)
