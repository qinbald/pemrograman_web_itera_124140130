import os

from dotenv import load_dotenv
from sqlalchemy import engine_from_config
from sqlalchemy.engine import URL
from sqlalchemy.orm import configure_mappers, sessionmaker
import zope.sqlalchemy

# Import seluruh model sebelum configure_mappers() agar terdaftar di Base.metadata
from .user import User  # noqa: F401
from .order import Order  # noqa: F401

configure_mappers()


def get_database_url():
    """Membaca konfigurasi database dari file .env dan membentuk URL SQLAlchemy."""
    load_dotenv()

    return URL.create(
        drivername='postgresql+psycopg2',
        username=os.getenv('DB_USER', 'postgres'),
        password=os.getenv('DB_PASSWORD', 'postgres'),
        host=os.getenv('DB_HOST', 'localhost'),
        port=int(os.getenv('DB_PORT', '5432')),
        database=os.getenv('DB_NAME', 'orders_api_db'),
    )


def get_engine(settings, prefix='sqlalchemy.'):
    return engine_from_config(settings, prefix)


def get_session_factory(engine):
    factory = sessionmaker()
    factory.configure(bind=engine)
    return factory


def get_tm_session(session_factory, transaction_manager, request=None):
    """Mendapatkan SQLAlchemy Session yang terikat dengan transaction manager."""
    dbsession = session_factory(info={'request': request})
    zope.sqlalchemy.register(
        dbsession,
        transaction_manager=transaction_manager,
    )
    return dbsession


def includeme(config):
    """Inisialisasi koneksi database dan menyuntikkan request.dbsession."""
    settings = config.get_settings()
    settings['tm.manager_hook'] = 'pyramid_tm.explicit_manager'

    config.include('pyramid_tm')
    config.include('pyramid_retry')

    dbengine = settings.get('dbengine')
    if not dbengine:
        dbengine = get_engine(settings)

    session_factory = get_session_factory(dbengine)
    config.registry['dbsession_factory'] = session_factory

    def dbsession(request):
        session = request.environ.get('app.dbsession')
        if session is None:
            session = get_tm_session(
                session_factory,
                request.tm,
                request=request,
            )
        return session

    config.add_request_method(dbsession, reify=True)
