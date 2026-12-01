<?php
declare(strict_types=1);

function role_permissions(): array
{
    return [
        'super_admin' => ['*'],
        'admin' => ['*'],
        'chief_editor' => ['article.read_all', 'article.create', 'article.update_any', 'article.review', 'article.publish', 'article.schedule', 'article.archive', 'article.delete', 'article.revisions', 'media.read', 'media.upload', 'category.manage', 'user.read'],
        'editor' => ['article.read_all', 'article.create', 'article.update_any', 'article.review', 'article.publish', 'article.schedule', 'article.archive', 'article.revisions', 'media.read', 'media.upload'],
        'reporter' => ['article.create', 'article.read_own', 'article.update_own', 'article.submit', 'article.delete', 'article.revisions', 'media.read', 'media.upload'],
        'journalist' => ['article.create', 'article.read_own', 'article.update_own', 'article.submit', 'article.delete', 'article.revisions', 'media.read', 'media.upload'],
        'photojournalist' => ['article.read_own', 'media.read', 'media.upload'],
    ];
}

function role_labels(): array
{
    return [
        'super_admin' => 'Super administrator',
        'admin' => 'Administrator',
        'chief_editor' => 'Chief editor',
        'editor' => 'Editor',
        'reporter' => 'Reporter',
        'journalist' => 'Journalist',
        'photojournalist' => 'Photojournalist',
    ];
}

function permission_descriptions(): array
{
    return [
        'article.read_all' => 'Read all articles',
        'article.create' => 'Create articles',
        'article.read_own' => 'Read own articles',
        'article.update_any' => 'Edit any article',
        'article.update_own' => 'Edit own articles',
        'article.submit' => 'Submit articles',
        'article.review' => 'Review articles',
        'article.publish' => 'Publish articles',
        'article.schedule' => 'Schedule publishing',
        'article.archive' => 'Archive or unpublish articles',
        'article.delete' => 'Delete draft or rejected articles',
        'article.revisions' => 'Read revision history',
        'media.read' => 'Browse media',
        'media.upload' => 'Upload media',
        'category.manage' => 'Manage categories',
        'user.read' => 'View users',
        'user.manage' => 'Create and manage newsroom users',
    ];
}

function can(array $user, string $code): bool
{
    $granted = role_permissions()[$user['role']] ?? [];
    return in_array('*', $granted, true) || in_array($code, $granted, true);
}

function require_perm(array $user, string $code): void
{
    if (!can($user, $code)) {
        fail(403, 'এই কাজের অনুমতি নেই');
    }
}

function assignable_roles(string $actorRole): array
{
    return match ($actorRole) {
        'super_admin' => array_keys(role_permissions()),
        'admin' => ['chief_editor', 'editor', 'reporter', 'journalist', 'photojournalist'],
        'chief_editor' => ['editor', 'reporter', 'journalist', 'photojournalist'],
        default => [],
    };
}
