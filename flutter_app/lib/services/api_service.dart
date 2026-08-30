import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/product.dart';
import '../models/order.dart';

class ApiException implements Exception {
  final String message;
  final int statusCode;
  ApiException(this.message, this.statusCode);
  @override
  String toString() => message;
}

class ApiService {
  /// 10.0.2.2 is the Android emulator's alias for the host machine's localhost.
  /// Override with --dart-define=API_BASE_URL=... for physical devices or web.
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:4000/api',
  );

  String? _token;

  void setToken(String? token) => _token = token;

  Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (_token != null) 'Authorization': 'Bearer $_token',
      };

  dynamic _decode(http.Response res) {
    final body = res.body.isNotEmpty ? jsonDecode(res.body) : {};
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return body;
    }
    throw ApiException(
      (body is Map && body['error'] != null) ? body['error'] as String : 'Request failed',
      res.statusCode,
    );
  }

  Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: _headers,
      body: jsonEncode({'email': email, 'password': password}),
    );
    return _decode(res) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> register(String email, String password, String name) async {
    final res = await http.post(
      Uri.parse('$baseUrl/auth/register'),
      headers: _headers,
      body: jsonEncode({'email': email, 'password': password, 'name': name}),
    );
    return _decode(res) as Map<String, dynamic>;
  }

  Future<List<Product>> getProducts() async {
    final res = await http.get(Uri.parse('$baseUrl/products'), headers: _headers);
    final data = _decode(res) as List<dynamic>;
    return data.map((e) => Product.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<Order> createOrder(List<Map<String, int>> items) async {
    final res = await http.post(
      Uri.parse('$baseUrl/orders'),
      headers: _headers,
      body: jsonEncode({'items': items}),
    );
    return Order.fromJson(_decode(res) as Map<String, dynamic>);
  }

  Future<List<Order>> getOrders() async {
    final res = await http.get(Uri.parse('$baseUrl/orders'), headers: _headers);
    final data = _decode(res) as List<dynamic>;
    return data.map((e) => Order.fromJson(e as Map<String, dynamic>)).toList();
  }
}
