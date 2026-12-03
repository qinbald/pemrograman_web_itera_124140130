def includeme(config):
    """Mendaftarkan seluruh endpoint REST API OrdersAPI."""
    config.add_static_view('static', 'static', cache_max_age=3600)

    # Health check endpoint
    config.add_route('home', '/', request_method='GET')

    # Endpoint Users
    config.add_route('users', '/api/v1/users')
    config.add_route('user_detail', '/api/v1/users/{id}')
    config.add_route('user_orders', '/api/v1/users/{id}/orders')

    # Endpoint Orders
    config.add_route('orders', '/api/v1/orders')
    config.add_route('order_detail', '/api/v1/orders/{id}')
