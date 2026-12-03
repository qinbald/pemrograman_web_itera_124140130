from marshmallow import Schema, fields, validate


class UserSchema(Schema):
    """Schema untuk serialisasi output data User."""
    id = fields.Integer(dump_only=True)
    name = fields.String()
    email = fields.Email()
    birth_date = fields.Date()
    is_active = fields.Boolean()
    created_at = fields.DateTime(dump_only=True)
    updated_at = fields.DateTime(dump_only=True)


class UserCreateSchema(Schema):
    """Schema untuk validasi input saat membuat User baru."""
    name = fields.String(required=True, validate=validate.Length(min=2, max=100))
    email = fields.Email(required=True, validate=validate.Length(max=120))
    birth_date = fields.Date(required=True)
    is_active = fields.Boolean(load_default=True)


class UserUpdateSchema(Schema):
    """Schema untuk validasi update parsial data User."""
    name = fields.String(validate=validate.Length(min=2, max=100))
    email = fields.Email(validate=validate.Length(max=120))
    birth_date = fields.Date()
    is_active = fields.Boolean()
