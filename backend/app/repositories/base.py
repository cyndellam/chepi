"""
Generic Base Repository.

Implements the Repository Pattern: all database access is encapsulated here,
completely isolating SQLAlchemy from the service and router layers.

Each concrete repository inherits from BaseRepository[ModelT] and may
override or extend the default CRUD methods.
"""
from __future__ import annotations
from typing import Generic, TypeVar, Type, Optional, Sequence

from sqlalchemy.orm import Session

from app.database import Base

ModelT = TypeVar("ModelT", bound=Base)  # type: ignore[type-arg]


class BaseRepository(Generic[ModelT]):
    """
    Generic CRUD repository for any SQLAlchemy model.
    Subclasses inject the concrete model class via the constructor.
    """

    def __init__(self, model: Type[ModelT], db: Session) -> None:
        self._model = model
        self._db = db

    # ── Read ──────────────────────────────────────────────────────────────

    def get_by_id(self, entity_id: int) -> Optional[ModelT]:
        return self._db.get(self._model, entity_id)

    def get_all(self) -> Sequence[ModelT]:
        return self._db.query(self._model).all()

    # ── Write ─────────────────────────────────────────────────────────────

    def create(self, entity: ModelT) -> ModelT:
        self._db.add(entity)
        self._db.flush()   # assigns PK without committing the outer transaction
        self._db.refresh(entity)
        return entity

    def update(self, entity: ModelT, data: dict) -> ModelT:
        for key, value in data.items():
            if value is not None:
                setattr(entity, key, value)
        self._db.flush()
        self._db.refresh(entity)
        return entity

    def delete(self, entity: ModelT) -> None:
        self._db.delete(entity)
        self._db.flush()

    # ── Transaction helper ────────────────────────────────────────────────

    def commit(self) -> None:
        self._db.commit()
