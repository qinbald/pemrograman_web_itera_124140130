from pyramid.config import Configurator
from pyramid.events import NewResponse
from pyramid.renderers import JSON

from .models import get_database_url


def add_cors_headers(event):
    """Menambahkan header CORS pada setiap HTTP response."""
    response = event.response
    response.headers.update({
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, DELETE, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Origin, Content-Type, Accept, Authorization',
    })


def main(global_config, **settings):
    """Fungsi utama untuk mengembalikan aplikasi WSGI Pyramid."""
    current_url = str(settings.get('sqlalchemy.url', ''))
    if not current_url.startswith('sqlite:///:memory:'):
        settings['sqlalchemy.url'] = get_database_url()

    with Configurator(settings=settings) as config:
        config.add_renderer('json', JSON(indent=4))
        config.add_subscriber(add_cors_headers, NewResponse)

        config.include('pyramid_jinja2')
        config.include('.models')
        config.include('.routes')

        # Route preflight CORS untuk semua path dengan method OPTIONS
        config.add_route('cors', '/{path:.*}', request_method='OPTIONS')

        config.scan()

    return config.make_wsgi_app()
