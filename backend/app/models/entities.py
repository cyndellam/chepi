"""
ORM Entity definitions.
All entities use SQLAlchemy declarative style with typed columns and
explicit FK/relationship declarations to enforce referential integrity.
"""
from __future__ import annotations

from sqlalchemy import String, Text, ForeignKey, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationships (one-to-many)
    folders: Mapped[list[Folder]] = relationship(
        "Folder", back_populates="project", cascade="all, delete-orphan"
    )
    links: Mapped[list[Link]] = relationship(
        "Link", back_populates="project", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Project id={self.id} name={self.name!r}>"


class Folder(Base):
    __tablename__ = "folders"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Relationships
    project: Mapped[Project] = relationship("Project", back_populates="folders")
    links: Mapped[list[Link]] = relationship(
        "Link", back_populates="folder", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Folder id={self.id} name={self.name!r} project_id={self.project_id}>"


class Submodule(Base):
    __tablename__ = "submodules"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)

    # Relationships
    links: Mapped[list[Link]] = relationship(
        "Link", back_populates="submodule"
    )

    def __repr__(self) -> str:
        return f"<Submodule id={self.id} name={self.name!r}>"


class Link(Base):
    __tablename__ = "links"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    folder_id: Mapped[int] = mapped_column(
        ForeignKey("folders.id", ondelete="CASCADE"), nullable=False, index=True
    )
    submodule_id: Mapped[int | None] = mapped_column(
        ForeignKey("submodules.id", ondelete="SET NULL"), nullable=True, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    url: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationships
    project: Mapped[Project] = relationship("Project", back_populates="links")
    folder: Mapped[Folder] = relationship("Folder", back_populates="links")
    submodule: Mapped[Submodule | None] = relationship("Submodule", back_populates="links")

    def __repr__(self) -> str:
        return f"<Link id={self.id} name={self.name!r}>"
