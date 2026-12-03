from marshmallow import ValidationError
from pyramid.httpexceptions import HTTPBadRequest, HTTPNoContent, HTTPNotFound
from pyramid.view import view_config

from ..schemas import OrderCreateSchema, OrderSchema, OrderUpdateSchema
from ..services import OrderService, UserService


@view_config(route_name='orders', request_method='GET', renderer='json')
def list_orders(request):
    """Mengambil seluruh daftar order aktif."""
    orders = OrderService.get_all_orders(request.dbsession)
    return OrderSchema(many=True).dump(orders)


@view_config(route_name='orders', request_method='POST', renderer='json')
def create_order(request):
    """Membuat order baru dengan cek user aktif dan order_code unik."""
    try:
        payload = request.json_body
    except ValueError:
        return HTTPBadRequest(json={'errors': {'json': ['Format JSON tidak valid.']}})

    try:
        data = OrderCreateSchema().load(payload)
    except ValidationError as err:
        return HTTPBadRequest(json={'errors': err.messages})

    # Pastikan user_id ada dan aktif
    user = UserService.get_user_by_id(request.dbsession, data['user_id'])
    if user is None:
        return HTTPNotFound(
            json={'errors': {'user_id': ['User tidak ditemukan atau tidak aktif.']}}
        )

    # Pastikan order_code belum dipakai
    existing = OrderService.get_order_by_code(request.dbsession, data['order_code'])
    if existing is not None:
        return HTTPBadRequest(
            json={'errors': {'order_code': ['Kode order sudah terdaftar.']}}
        )

    order = OrderService.create_order(request.dbsession, data)
    request.response.status = 201
    return OrderSchema().dump(order)


@view_config(route_name='order_detail', request_method='GET', renderer='json')
def get_order(request):
    """Mengambil detail satu order aktif berdasarkan ID."""
    try:
        order_id = int(request.matchdict['id'])
    except ValueError:
        return HTTPNotFound(json={'errors': {'id': ['Order tidak ditemukan.']}})

    order = OrderService.get_order_by_id(request.dbsession, order_id)
    if order is None:
        return HTTPNotFound(json={'errors': {'id': ['Order tidak ditemukan.']}})

    return OrderSchema().dump(order)


@view_config(route_name='order_detail', request_method='PUT', renderer='json')
def update_order(request):
    """Memperbarui data order secara parsial berdasarkan ID."""
    try:
        order_id = int(request.matchdict['id'])
    except ValueError:
        return HTTPNotFound(json={'errors': {'id': ['Order tidak ditemukan.']}})

    order = OrderService.get_order_by_id(request.dbsession, order_id)
    if order is None:
        return HTTPNotFound(json={'errors': {'id': ['Order tidak ditemukan.']}})

    try:
        payload = request.json_body
    except ValueError:
        return HTTPBadRequest(json={'errors': {'json': ['Format JSON tidak valid.']}})

    try:
        data = OrderUpdateSchema().load(payload)
    except ValidationError as err:
        return HTTPBadRequest(json={'errors': err.messages})

    updated = OrderService.update_order(request.dbsession, order, data)
    return OrderSchema().dump(updated)


@view_config(route_name='order_detail', request_method='DELETE', renderer='json')
def delete_order(request):
    """Menghapus order (soft delete) berdasarkan ID."""
    try:
        order_id = int(request.matchdict['id'])
    except ValueError:
        return HTTPNotFound(json={'errors': {'id': ['Order tidak ditemukan.']}})

    order = OrderService.get_order_by_id(request.dbsession, order_id)
    if order is None:
        return HTTPNotFound(json={'errors': {'id': ['Order tidak ditemukan.']}})

    OrderService.delete_order(request.dbsession, order)
    return HTTPNoContent()
