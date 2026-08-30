import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:inventory_order_manager/main.dart';
import 'package:inventory_order_manager/providers/auth_provider.dart';
import 'package:inventory_order_manager/providers/catalog_provider.dart';
import 'package:inventory_order_manager/services/api_service.dart';
import 'package:inventory_order_manager/screens/login_screen.dart';

void main() {
  testWidgets('shows the login screen with email/password fields when unauthenticated', (tester) async {
    await tester.pumpWidget(const InventoryOrderManagerApp());
    await tester.pump();

    expect(find.byType(LoginScreen), findsOneWidget);
    expect(find.text('Email'), findsOneWidget);
    expect(find.text('Password'), findsOneWidget);
    expect(find.text('Sign in'), findsWidgets);
  });

  testWidgets('toggles between sign-in and register modes', (tester) async {
    final api = ApiService();
    await tester.pumpWidget(
      MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => AuthProvider(api)),
          ChangeNotifierProvider(create: (_) => CatalogProvider(api)),
        ],
        child: const MaterialAppWrapper(),
      ),
    );
    await tester.pump();

    expect(find.text('Full name'), findsNothing);
    await tester.tap(find.text("Don't have an account? Register"));
    await tester.pump();
    expect(find.text('Full name'), findsOneWidget);
  });
}

/// Small wrapper so the second test can mount LoginScreen directly under MaterialApp
/// without going through the auth-gated root widget.
class MaterialAppWrapper extends StatelessWidget {
  const MaterialAppWrapper({super.key});
  @override
  Widget build(BuildContext context) {
    return const MaterialApp(home: LoginScreen());
  }
}
