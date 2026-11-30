"""Create the newsroom tables from the SQLAlchemy metadata."""
from alembic import op
from app.database import Base
from app import models
revision="0001_newsroom_foundation"
down_revision=None
branch_labels=None
depends_on=None
def upgrade(): Base.metadata.create_all(bind=op.get_bind())
def downgrade():
    # Deliberately non-destructive: dropping all metadata can erase application data.
    raise NotImplementedError("Create an explicit, reviewed downgrade migration before rolling back.")
