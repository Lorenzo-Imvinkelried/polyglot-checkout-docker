<?php

declare(strict_types=1);

namespace Store;

final class Catalog
{
    /** @var array<int, array{id: string, name: string, description: string, price: float, currency: string}> */
    private const PRODUCTS = [
        [
            'id' => 'prod-1',
            'name' => 'Teclado Mecánico 75%',
            'description' => 'Switches táctiles silenciosos, layout compacto y conectividad USB-C.',
            'price' => 89.90,
            'currency' => 'USD',
        ],
        [
            'id' => 'prod-2',
            'name' => 'Mouse Ergonómico Inalámbrico',
            'description' => 'Sensor óptico de alta precisión y batería recargable de larga duración.',
            'price' => 49.50,
            'currency' => 'USD',
        ],
        [
            'id' => 'prod-3',
            'name' => 'Auriculares Studio ANC',
            'description' => 'Cancelación activa de ruido y audio balanceado para trabajo diario.',
            'price' => 129.00,
            'currency' => 'USD',
        ],
    ];

    /**
     * @return array<int, array{id: string, name: string, description: string, price: float, currency: string}>
     */
    public static function all(): array
    {
        return self::PRODUCTS;
    }

    /**
     * @return array{id: string, name: string, description: string, price: float, currency: string}|null
     */
    public static function findById(string $id): ?array
    {
        foreach (self::PRODUCTS as $product) {
            if ($product['id'] === $id) {
                return $product;
            }
        }

        return null;
    }
}
