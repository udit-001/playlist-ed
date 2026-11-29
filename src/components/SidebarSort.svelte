<button type="button" class="btn btn-secondary rounded-end dropdown-toggle-split" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Sort videos" title="Sort videos">
    {#if $sidebarSort !== ""}<i class="bi bi-sort-down-alt"></i>{:else}<i class="bi bi-sort-down"></i>{/if}
</button>
<ul class="dropdown-menu dropdown-menu-end">
    {#each SORT_GROUPS as group}
        <li><h6 class="dropdown-header">{group.label}</h6></li>
        {#each group.modes as mode}
            <li class="mx-1">
                <input
                    type="radio"
                    name="videos-sort"
                    class="btn-check"
                    id="videos-sort-{mode.value || 'default'}"
                    value={mode.value}
                    checked={mode.value === $sidebarSort}
                    on:change={() => setSidebarSort(mode.value)}
                    autocomplete="off"
                >
                <label class="btn w-100 text-start" for="videos-sort-{mode.value || 'default'}">{mode.label}</label>
            </li>
        {/each}
    {/each}
</ul>

<script>
    import { sidebarSort, setSidebarSort } from '../store/sort';
    import { SORT_GROUPS } from '../lib/sortVideos';
</script>
