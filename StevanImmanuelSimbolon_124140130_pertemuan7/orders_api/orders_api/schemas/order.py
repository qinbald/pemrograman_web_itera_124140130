from marshmallow import Schema, fields, validate

from .user import UserSchema

ALLOWED_ORDER_STATUS = ['pending', 'paid', 'shipped', 'completed', 'cancelled']


class OrderSchema(Schema):
    """Schema untuk serialisasi output data Order beserta relasi User."""
    id = fields.Integer(dump_only=True)
    order_code = fields.String()
    item_name = fields.String()
    total_price = fields.Float()
    status = fields.String()
    is_active = fields.Boolean()
    user_id = fields.Integer()
    user = fields.Nested(UserSchema, only=('id', 'name', 'email'), dump_only=True)
    created_at = fields.DateTime(dump_only=True)
    updated_at = fields.DateTime(dump_only=True)


class OrderCreateSchema(Schema):
    """Schema untuk validasi input saat membuat Order baru."""
    order_code = fields.String(required=True, validate=validate.Length(min=4, max=50))
    item_name = fields.String(required=True, validate=validate.Length(min=2, max=150))
    total_price = fields.Float(required=True, validate=validate.Range(min=0.01))
    status = fields.String(
        validate=validate.OneOf(ALLOWED_ORDER_STATUS),
        load_default='pending',
    )
    is_active = fields.Boolean(load_default=True)
    user_id = fields.Integer(required=True)


class OrderUpdateSchema(Schema):
    """Schema untuk validasi update parsial data Order."""
    item_name = fields.String(validate=validate.Length(min=2, max=150))
    total_price = fields.Float(validate=validate.Range(min=0.01))
    status = fields.String(validate=validate.OneOf(ALLOWED_ORDER_STATUS))
    is_active = fields.Boolean()
