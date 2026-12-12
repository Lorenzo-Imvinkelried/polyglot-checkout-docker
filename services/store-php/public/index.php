<?php

declare(strict_types=1);

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;
use Store\Catalog;
use Store\Config;
use Store\PaymentsClient;

require dirname(__DIR__) . '/vendor/autoload.php';

Config::load(dirname(__DIR__));

$app = AppFactory::create();
$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();

$isDev = Config::get('APP_ENV', 'development') === 'development';
$app->addErrorMiddleware($isDev, true, true);

/**
 * Helper para responder en formato JSON.
 *
 * @param array<string, mixed> $payload
 */
$jsonResponse = static function (Response $response, array $payload, int $status = 200): Response {
    $response->getBody()->write((string) json_encode($payload, JSON_UNESCAPED_UNICODE));

    return $response
        ->withHeader('Content-Type', 'application/json')
        ->withStatus($status);
};

$app->get('/health', static function (Request $request, Response $response) use ($jsonResponse): Response {
    return $jsonResponse($response, ['status' => 'ok']);
});

$app->get('/products', static function (Request $request, Response $response) use ($jsonResponse): Response {
    return $jsonResponse($response, [
        'products' => Catalog::all(),
    ]);
});

$app->post('/checkout', static function (Request $request, Response $response) use ($jsonResponse): Response {
    $body = $request->getParsedBody();

    if (!is_array($body)) {
        $decoded = json_decode((string) $request->getBody(), true);
        $body = is_array($decoded) ? $decoded : [];
    }

    $productId = isset($body['product_id']) ? trim((string) $body['product_id']) : '';
    $quantity = isset($body['quantity']) ? (int) $body['quantity'] : 1;
    $customerEmail = isset($body['customer_email']) ? trim((string) $body['customer_email']) : '';
    $cardNumber = isset($body['card_number']) ? trim((string) $body['card_number']) : '';

    if ($productId === '' || $customerEmail === '' || $cardNumber === '') {
        return $jsonResponse($response, [
            'error' => 'Los campos product_id, customer_email y card_number son obligatorios',
        ], 400);
    }

    if (!filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
        return $jsonResponse($response, [
            'error' => 'El formato de customer_email no es válido',
        ], 400);
    }

    if ($quantity < 1 || $quantity > 99) {
        return $jsonResponse($response, [
            'error' => 'La cantidad (quantity) debe estar entre 1 y 99',
        ], 400);
    }

    $product = Catalog::findById($productId);
    if ($product === null) {
        return $jsonResponse($response, [
            'error' => 'Producto no encontrado en el catálogo',
            'product_id' => $productId,
        ], 404);
    }

    $paymentsUrl = Config::get('PAYMENTS_SERVICE_URL');
    if ($paymentsUrl === null) {
        return $jsonResponse($response, [
            'error' => 'La variable de entorno PAYMENTS_SERVICE_URL no está configurada',
        ], 503);
    }

    $orderId = 'ORD-' . strtoupper(bin2hex(random_bytes(4)));
    $totalAmount = round($product['price'] * $quantity, 2);

    $client = new PaymentsClient($paymentsUrl, Config::getInt('HTTP_TIMEOUT', 5));
    $paymentResult = $client->createPayment([
        'order_id' => $orderId,
        'product_id' => $product['id'],
        'product_name' => $product['name'],
        'quantity' => $quantity,
        'amount' => $totalAmount,
        'currency' => $product['currency'],
        'customer_email' => $customerEmail,
        'card_number' => $cardNumber,
    ]);

    if (!$paymentResult['ok']) {
        return $jsonResponse($response, [
            'order_id' => $orderId,
            'status' => 'FAILED',
            'product' => $product,
            'quantity' => $quantity,
            'total_amount' => $totalAmount,
            'payment_error' => $paymentResult['data'],
        ], $paymentResult['status']);
    }

    return $jsonResponse($response, [
        'order_id' => $orderId,
        'status' => 'COMPLETED',
        'product' => $product,
        'quantity' => $quantity,
        'total_amount' => $totalAmount,
        'currency' => $product['currency'],
        'payment' => $paymentResult['data']['payment'] ?? $paymentResult['data'],
        'shipping' => $paymentResult['data']['shipping'] ?? null,
        'notification' => $paymentResult['data']['notification'] ?? null,
    ], 201);
});

$app->run();
