"""
Pydantic schemas (v2).
Separate Input (request) and Output (response) schemas per entity,
plus a SearchFilters schema for the advanced query endpoint.
"""
from __future__ import annotations
import re
from typing import Optional
from pydantic import BaseModel, HttpUrl, field_validator, ConfigDict


# ─────────────────────────────── Project ────────────────────────────────

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("El nombre del proyecto no puede estar vacío.")
        return v.strip()


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: Optional[str]
    folder_count: Optional[int] = None
    link_count: Optional[int] = None


# ─────────────────────────────── Folder ─────────────────────────────────

class FolderCreate(BaseModel):
    project_id: int
    name: str

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("El nombre de la carpeta no puede estar vacío.")
        return v.strip()


class FolderUpdate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("El nombre de la carpeta no puede estar vacío.")
        return v.strip()


class FolderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    name: str
    is_default: bool
    project_name: Optional[str] = None  # Populated by service layer


# ─────────────────────────────── Submodule ──────────────────────────────

class SubmoduleCreate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def alphanumeric_only(cls, v: str) -> str:
        v = v.strip().upper()
        if not re.fullmatch(r"[A-Z0-9]+", v):
            raise ValueError(
                "El nombre del submódulo debe ser alfanumérico (sin espacios ni caracteres especiales)."
            )
        return v


class SubmoduleUpdate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def alphanumeric_only(cls, v: str) -> str:
        v = v.strip().upper()
        if not re.fullmatch(r"[A-Z0-9]+", v):
            raise ValueError(
                "El nombre del submódulo debe ser alfanumérico (sin espacios ni caracteres especiales)."
            )
        return v


class SubmoduleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    link_count: Optional[int] = None  # Populated by service layer


# ─────────────────────────────── Link ───────────────────────────────────

class LinkCreate(BaseModel):
    project_id: int
    folder_id: int
    submodule_id: Optional[int] = None
    name: str
    url: str
    description: Optional[str] = None

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("El nombre del link no puede estar vacío.")
        return v.strip()

    @field_validator("url")
    @classmethod
    def valid_url(cls, v: str) -> str:
        if not v.startswith(("http://", "https://")):
            raise ValueError("La URL debe comenzar con http:// o https://")
        return v.strip()


class LinkUpdate(BaseModel):
    folder_id: Optional[int] = None
    submodule_id: Optional[int] = None
    name: Optional[str] = None
    url: Optional[str] = None
    description: Optional[str] = None


class LinkOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    folder_id: int
    submodule_id: Optional[int]
    name: str
    url: str
    description: Optional[str]
    # Denormalized display fields (populated by service/repository join)
    project_name: Optional[str] = None
    folder_name: Optional[str] = None
    submodule_name: Optional[str] = None


# ─────────────────────────── Search Filters ─────────────────────────────

class SearchFilters(BaseModel):
    """
    All filters are optional and accumulate via AND logic in the SQL query.
    - project_id + folder_id: cascading selects
    - has_submodule: True = only links WITH submodule, False = only WITHOUT
    - submodule_text: free-text match on submodule.name (ILIKE)
    - link_text: free-text match on link.name OR link.description (ILIKE)
    """
    project_id: Optional[int] = None
    folder_id: Optional[int] = None
    has_submodule: Optional[bool] = None
    submodule_text: Optional[str] = None
    link_text: Optional[str] = None
