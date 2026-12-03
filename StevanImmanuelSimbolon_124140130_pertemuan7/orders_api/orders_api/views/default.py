from pyramid.view import view_config


@view_config(route_name='home', request_method='GET', renderer='json')
def home_view(request):
    """Endpoint health check sederhana."""
    return {'status': 'ok', 'service': 'OrdersAPI'}
