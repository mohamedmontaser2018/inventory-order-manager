import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/catalog_provider.dart';

class OrderHistoryScreen extends StatefulWidget {
  const OrderHistoryScreen({super.key});

  @override
  State<OrderHistoryScreen> createState() => _OrderHistoryScreenState();
}

class _OrderHistoryScreenState extends State<OrderHistoryScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => context.read<CatalogProvider>().loadOrders());
  }

  @override
  Widget build(BuildContext context) {
    final catalog = context.watch<CatalogProvider>();

    if (catalog.isLoading && catalog.orders.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }
    if (catalog.orders.isEmpty) {
      return const Center(child: Text('No orders yet'));
    }

    return RefreshIndicator(
      onRefresh: () => context.read<CatalogProvider>().loadOrders(),
      child: ListView.builder(
        itemCount: catalog.orders.length,
        itemBuilder: (context, i) {
          final order = catalog.orders[i];
          return ExpansionTile(
            title: Text('Order #${order.id} · \$${order.totalDollars.toStringAsFixed(2)}'),
            subtitle: Text('${order.status} · ${order.createdAt}'),
            children: order.items
                .map((item) => ListTile(
                      title: Text(item.productName),
                      trailing: Text('x${item.quantity}'),
                    ))
                .toList(),
          );
        },
      ),
    );
  }
}
