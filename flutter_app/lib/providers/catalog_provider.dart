import 'package:flutter/foundation.dart';
import '../models/product.dart';
import '../models/order.dart';
import '../services/api_service.dart';

class CatalogProvider extends ChangeNotifier {
  final ApiService api;
  CatalogProvider(this.api);

  List<Product> products = [];
  List<Order> orders = [];
  bool isLoading = false;
  String? error;

  Future<void> loadProducts() async {
    isLoading = true;
    error = null;
    notifyListeners();
    try {
      products = await api.getProducts();
    } on ApiException catch (e) {
      error = e.message;
    } finally {
      isLoading = false;
      notifyListeners();
    }
  }

  Future<void> loadOrders() async {
    isLoading = true;
    error = null;
    notifyListeners();
    try {
      orders = await api.getOrders();
    } on ApiException catch (e) {
      error = e.message;
    } finally {
      isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> placeOrder(int productId, int quantity) async {
    try {
      await api.createOrder([
        {'product_id': productId, 'quantity': quantity}
      ]);
      await loadProducts();
      return true;
    } on ApiException catch (e) {
      error = e.message;
      notifyListeners();
      return false;
    }
  }
}
