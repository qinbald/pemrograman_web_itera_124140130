def test_create_and_get_users(testapp):
    """Menguji POST 201 dan GET 200 pada endpoint /api/v1/users."""
    payload = {
        'name': 'Gaius Octavius',
        'email': 'gaius.octavius@roma.example',
        'birth_date': '0063-09-23',
    }
    res_post = testapp.post_json('/api/v1/users', payload, status=201)
    assert res_post.json['name'] == 'Gaius Octavius'
    assert res_post.json['email'] == 'gaius.octavius@roma.example'

    res_get = testapp.get('/api/v1/users', status=200)
    emails = [u['email'] for u in res_get.json]
    assert 'gaius.octavius@roma.example' in emails


def test_create_and_get_order_with_user_relation(testapp):
    """Menguji POST 201 order, relasi nested user.name, dan GET detail 200."""
    user_payload = {
        'name': 'Marcus Ulpius Traianus',
        'email': 'traianus@roma.example',
        'birth_date': '0053-09-18',
    }
    res_user = testapp.post_json('/api/v1/users', user_payload, status=201)
    user_id = res_user.json['id']

    order_payload = {
        'order_code': 'ORD-TEST-001',
        'item_name': 'Pilar Kemenangan Trajan',
        'total_price': 750000.0,
        'status': 'paid',
        'user_id': user_id,
    }
    res_order = testapp.post_json('/api/v1/orders', order_payload, status=201)
    order_id = res_order.json['id']
    assert res_order.json['order_code'] == 'ORD-TEST-001'
    assert res_order.json['user']['name'] == 'Marcus Ulpius Traianus'

    res_detail = testapp.get(f'/api/v1/orders/{order_id}', status=200)
    assert res_detail.json['id'] == order_id
    assert res_detail.json['user']['name'] == 'Marcus Ulpius Traianus'


def test_update_and_delete_order(testapp):
    """Menguji PUT 200, DELETE 204, lalu GET 404 pada endpoint /api/v1/orders/{id}."""
    user_payload = {
        'name': 'Flavius Belisarius',
        'email': 'belisarius@roma.example',
        'birth_date': '0505-01-15',
    }
    res_user = testapp.post_json('/api/v1/users', user_payload, status=201)
    user_id = res_user.json['id']

    order_payload = {
        'order_code': 'ORD-TEST-002',
        'item_name': 'Pedang Spatha Kavaleri',
        'total_price': 420000.0,
        'status': 'pending',
        'user_id': user_id,
    }
    res_order = testapp.post_json('/api/v1/orders', order_payload, status=201)
    order_id = res_order.json['id']

    res_update = testapp.put_json(
        f'/api/v1/orders/{order_id}',
        {'status': 'completed', 'total_price': 450000.0},
        status=200,
    )
    assert res_update.json['status'] == 'completed'
    assert res_update.json['total_price'] == 450000.0

    testapp.delete(f'/api/v1/orders/{order_id}', status=204)
    testapp.get(f'/api/v1/orders/{order_id}', status=404)


def test_create_user_validation_error(testapp):
    """Menguji POST data user tidak valid mengembalikan 400 dengan key errors."""
    invalid_payload = {
        'name': 'A',
        'email': 'bukan-email-valid',
        'birth_date': 'tanggal-salah',
    }
    res = testapp.post_json('/api/v1/users', invalid_payload, status=400)
    assert 'errors' in res.json
    assert 'name' in res.json['errors']
    assert 'email' in res.json['errors']
    assert 'birth_date' in res.json['errors']
