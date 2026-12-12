<?php

declare(strict_types=1);

namespace Store;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\BadResponseException;
use GuzzleHttp\Exception\GuzzleException;

final class PaymentsClient
{
    private Client $http;

    public function __construct(string $baseUrl, int $timeoutSeconds = 5)
    {
        $this->http = new Client([
            'base_uri' => rtrim($baseUrl, '/') . '/',
            'timeout' => $timeoutSeconds,
        ]);
    }

    /**
     * @param array<string, mixed> $payload
     * @return array{ok: bool, status: int, data: array<string, mixed>}
     */
    public function createPayment(array $payload): array
    {
        try {
            $response = $this->http->post('payments', [
                'json' => $payload,
                'headers' => [
                    'Accept' => 'application/json',
                ],
            ]);

            $decoded = json_decode((string) $response->getBody(), true);

            return [
                'ok' => true,
                'status' => $response->getStatusCode(),
                'data' => is_array($decoded) ? $decoded : [],
            ];
        } catch (BadResponseException $e) {
            $response = $e->getResponse();
            $decoded = json_decode((string) $response->getBody(), true);

            return [
                'ok' => false,
                'status' => $response->getStatusCode(),
                'data' => is_array($decoded)
                    ? $decoded
                    : ['error' => 'Error devuelto por el servicio de pagos'],
            ];
        } catch (GuzzleException $e) {
            return [
                'ok' => false,
                'status' => 502,
                'data' => [
                    'error' => 'No se pudo conectar con el servicio de pagos',
                    'details' => $e->getMessage(),
                ],
            ];
        }
    }
}
