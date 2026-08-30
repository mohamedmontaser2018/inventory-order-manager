class Product {
  final int id;
  final String sku;
  final String name;
  final String description;
  final int priceCents;
  final int stockQuantity;
  final int reorderLevel;

  Product({
    required this.id,
    required this.sku,
    required this.name,
    required this.description,
    required this.priceCents,
    required this.stockQuantity,
    required this.reorderLevel,
  });

  double get priceDollars => priceCents / 100;
  bool get isLowStock => stockQuantity <= reorderLevel;

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] as int,
      sku: json['sku'] as String,
      name: json['name'] as String,
      description: (json['description'] as String?) ?? '',
      priceCents: json['price_cents'] as int,
      stockQuantity: json['stock_quantity'] as int,
      reorderLevel: json['reorder_level'] as int,
    );
  }
}
