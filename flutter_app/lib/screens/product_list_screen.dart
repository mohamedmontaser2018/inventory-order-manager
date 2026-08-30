import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/catalog_provider.dart';
import '../models/product.dart';

class ProductListScreen extends StatefulWidget {
  const ProductListScreen({super.key});

  @override
  State<ProductListScreen> createState() => _ProductListScreenState();
}

class _ProductListScreenState extends State<ProductListScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => context.read<CatalogProvider>().loadProducts());
  }

  Future<void> _showOrderDialog(Product product) async {
    int quantity = 1;
    final result = await showDialog<int>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setState) => AlertDialog(
          title: Text('Order ${product.name}'),
          content: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              IconButton(
                onPressed: quantity > 1 ? () => setState(() => quantity--) : null,
                icon: const Icon(Icons.remove),
              ),
              Text('$quantity', style: Theme.of(ctx).textTheme.titleLarge),
              IconButton(
                onPressed: quantity < product.stockQuantity ? () => setState(() => quantity++) : null,
                icon: const Icon(Icons.add),
              ),
            ],
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
            FilledButton(onPressed: () => Navigator.pop(ctx, quantity), child: const Text('Place order')),
          ],
        ),
      ),
    );

    if (result != null && mounted) {
      final catalog = context.read<CatalogProvider>();
      final success = await catalog.placeOrder(product.id, result);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(success ? 'Order placed successfully' : (catalog.error ?? 'Order failed'))),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final catalog = context.watch<CatalogProvider>();

    if (catalog.isLoading && catalog.products.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }
    if (catalog.error != null && catalog.products.isEmpty) {
      return Center(child: Text('Error: ${catalog.error}'));
    }

    return RefreshIndicator(
      onRefresh: () => context.read<CatalogProvider>().loadProducts(),
      child: ListView.builder(
        itemCount: catalog.products.length,
        itemBuilder: (context, i) {
          final p = catalog.products[i];
          return ListTile(
            leading: CircleAvatar(child: Text(p.name.isNotEmpty ? p.name[0] : '?')),
            title: Text(p.name),
            subtitle: Text('SKU ${p.sku} · \$${p.priceDollars.toStringAsFixed(2)}'),
            trailing: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  '${p.stockQuantity} in stock',
                  style: TextStyle(color: p.isLowStock ? Colors.red : Colors.green, fontWeight: FontWeight.bold),
                ),
              ],
            ),
            onTap: p.stockQuantity > 0 ? () => _showOrderDialog(p) : null,
            enabled: p.stockQuantity > 0,
          );
        },
      ),
    );
  }
}
