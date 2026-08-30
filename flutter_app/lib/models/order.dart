class OrderItem {
  final int productId;
  final String productName;
  final int quantity;
  final int unitPriceCents;

  OrderItem({
    required this.productId,
    required this.productName,
    required this.quantity,
    required this.unitPriceCents,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      productId: json['product_id'] as int,
      productName: json['product_name'] as String,
      quantity: json['quantity'] as int,
      unitPriceCents: json['unit_price_cents'] as int,
    );
  }
}

class Order {
  final int id;
  final String status;
  final int totalCents;
  final String createdAt;
  final List<OrderItem> items;

  Order({
    required this.id,
    required this.status,
    required this.totalCents,
    required this.createdAt,
    required this.items,
  });

  double get totalDollars => totalCents / 100;

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'] as int,
      status: json['status'] as String,
      totalCents: json['total_cents'] as int,
      createdAt: json['created_at'] as String,
      items: (json['items'] as List<dynamic>? ?? [])
          .map((e) => OrderItem.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}
