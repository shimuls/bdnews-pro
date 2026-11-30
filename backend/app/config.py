from pydantic_settings import BaseSettings, SettingsConfigDict
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    app_name: str = "bdnews.pro API"
    api_prefix: str = "/api/v1"
    database_url: str = "postgresql+psycopg://bdnews:change_me@localhost:5432/bdnews"
    jwt_secret: str = "CHANGE_THIS_SECRET_BEFORE_DEPLOYMENT"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 60
    bootstrap_admin_secret: str = "CHANGE_THIS_BOOTSTRAP_SECRET"
    cors_origins: str = "http://localhost:3000"
settings = Settings()
