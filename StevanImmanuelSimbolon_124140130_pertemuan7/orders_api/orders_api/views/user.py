from marshmallow import ValidationError
from pyramid.httpexceptions import HTTPBadRequest, HTTPNoContent, HTTPNotFound
from pyramid.view import view_config

from ..schemas import OrderSchema, UserCreateSchema, UserSchema, UserUpdateSchema
from ..services import OrderService, UserService


@view_config(route_name='users', request_method='GET', renderer='json')
def list_users(request):
    """Mengambil seluruh daftar user aktif."""
    users = UserService.get_all_users(request.dbsession)
    return UserSchema(many=True).dump(users)


@view_config(route_name='users', request_method='POST', renderer='json')
def create_user(request):
    """Membuat user baru dengan validasi Marshmallow dan cek email unik."""
    try:
        payload = request.json_body
    except ValueError:
        return HTTPBadRequest(json={'errors': {'json': ['Format JSON tidak valid.']}})

    try:
        data = UserCreateSchema().load(payload)
    except ValidationError as err:
        return HTTPBadRequest(json={'errors': err.messages})

    existing = UserService.get_user_by_email(request.dbsession, data['email'])
    if existing is not None:
        return HTTPBadRequest(
            json={'errors': {'email': ['Email sudah terdaftar.']}}
        )

    user = UserService.create_user(request.dbsession, data)
    request.response.status = 201
    return UserSchema().dump(user)


@view_config(route_name='user_detail', request_method='GET', renderer='json')
def get_user(request):
    """Mengambil detail satu user aktif berdasarkan ID."""
    try:
        user_id = int(request.matchdict['id'])
    except ValueError:
        return HTTPNotFound(json={'errors': {'id': ['User tidak ditemukan.']}})

    user = UserService.get_user_by_id(request.dbsession, user_id)
    if user is None:
        return HTTPNotFound(json={'errors': {'id': ['User tidak ditemukan.']}})

    return UserSchema().dump(user)


@view_config(route_name='user_detail', request_method='PUT', renderer='json')
def update_user(request):
    """Memperbarui data user secara parsial berdasarkan ID."""
    try:
        user_id = int(request.matchdict['id'])
    except ValueError:
        return HTTPNotFound(json={'errors': {'id': ['User tidak ditemukan.']}})

    user = UserService.get_user_by_id(request.dbsession, user_id)
    if user is None:
        return HTTPNotFound(json={'errors': {'id': ['User tidak ditemukan.']}})

    try:
        payload = request.json_body
    except ValueError:
        return HTTPBadRequest(json={'errors': {'json': ['Format JSON tidak valid.']}})

    try:
        data = UserUpdateSchema().load(payload)
    except ValidationError as err:
        return HTTPBadRequest(json={'errors': err.messages})

    # Cek keunikan email jika email diubah
    if 'email' in data and data['email'] != user.email:
        existing = UserService.get_user_by_email(request.dbsession, data['email'])
        if existing is not None:
            return HTTPBadRequest(
                json={'errors': {'email': ['Email sudah digunakan oleh user lain.']}}
            )

    updated = UserService.update_user(request.dbsession, user, data)
    return UserSchema().dump(updated)


@view_config(route_name='user_detail', request_method='DELETE', renderer='json')
def delete_user(request):
    """Menghapus user (soft delete) berdasarkan ID."""
    try:
        user_id = int(request.matchdict['id'])
    except ValueError:
        return HTTPNotFound(json={'errors': {'id': ['User tidak ditemukan.']}})

    user = UserService.get_user_by_id(request.dbsession, user_id)
    if user is None:
        return HTTPNotFound(json={'errors': {'id': ['User tidak ditemukan.']}})

    UserService.delete_user(request.dbsession, user)
    return HTTPNoContent()


@view_config(route_name='user_orders', request_method='GET', renderer='json')
def list_user_orders(request):
    """Mengambil semua order aktif milik user tertentu."""
    try:
        user_id = int(request.matchdict['id'])
    except ValueError:
        return HTTPNotFound(json={'errors': {'id': ['User tidak ditemukan.']}})

    user = UserService.get_user_by_id(request.dbsession, user_id)
    if user is None:
        return HTTPNotFound(json={'errors': {'id': ['User tidak ditemukan.']}})

    orders = OrderService.get_orders_by_user_id(request.dbsession, user_id)
    return OrderSchema(many=True).dump(orders)
