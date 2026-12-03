from pyramid.view import view_config


@view_config(route_name='cors', request_method='OPTIONS', renderer='json')
def cors_options_view(request):
    """Handler untuk permintaan preflight CORS (OPTIONS)."""
    return {}
