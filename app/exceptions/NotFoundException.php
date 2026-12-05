<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

/** El recurso pedido no existe (HTTP 404). */
final class NotFoundException extends RuntimeException
{
}
