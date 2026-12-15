<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

/**
 * Levée lorsque le fournisseur d'IA est indisponible ou renvoie une réponse inexploitable.
 */
class AiServiceException extends RuntimeException {}
