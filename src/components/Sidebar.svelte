<nav class="sidebar offcanvas-start offcanvas-md" tabindex="-1" id="sidebar-example">
    <div class="offcanvas-header">
        <!-- <a class="sidebar-brand" href="#"> -->
          <a href="/" class="btn float-start" aria-label="Back to your playlists">
            <i class="bi bi-chevron-double-left"></i>
          </a>
          <!-- <button class="btn" data-bs-toggle="offcanvas" aria-label="Close" data-bs-target="#sidebar-example"></button> -->
          <!-- <img src="..." alt="Logo" width="24" height="24" class="d-inline-block align-text-top"> -->
          <h5 class="mx-auto align-middle mb-0 fw-normal">
            Videos
          </h5>
          <!-- <button type="button" class="btn btn-secondary ms-auto">
            <i class="bi bi-bookmark-plus-fill"></i>
          </button> -->
        <!-- </a> -->
          <button type="button" class="btn-close d-md-none" data-bs-dismiss="offcanvas" aria-label="Close" data-bs-target="#sidebar-example"></button>
    </div>
    <SidebarSearch />
      <div class="offcanvas-body position-relative pt-0">
          <ul class="sidebar-nav list">
              <!-- <li>
                  <h6 class=" sidebar-header text-center">Contents</h6>
              </li> -->
              <!-- <li><hr class="sidebar-divider"></li> -->
              {#if  loading}
                {#each {length: 8} as _, i}
                  <span class="placeholder col-12 placeholder-lg mb-2 placeholder-wave" class:d-none={!loading}></span>
                {/each}
              {:else if (filteredVideos ?? []).length === 0}
                <li class="text-body-secondary text-center p-3">
                  No videos match your search or filter.
                </li>
              {:else}
                {#each filteredVideos as lesson, index}
                  <SidebarItem title={lesson.name} {index} isActive={lesson.watchId === videoId} watchId={lesson.watchId} completed={$completedVideos.includes(lesson.watchId)}/>
                {/each}
              {/if}
          </ul>
      </div>
  </nav>

<script>
  import { lessons, sidebarQuery, sidebarFilter, completedVideos } from '../store/state.js';
  import { sidebarSort } from '../store/sort.js';
  import { sortVideos } from '../lib/sortVideos.js';
  import SidebarItem from './SidebarItem.svelte';
  import SidebarSearch from './SidebarSearch.svelte';
  export let loading;
  export let videoId;
  var filteredVideos = [];

  // Filter, then search, then order -- the same pipeline the helper line describes.
  $: filteredVideos = sortVideos(
    ($lessons['videos'] ?? []).filter(item => {
      const nameMatch = $sidebarQuery
        ? item.name.toLowerCase().includes($sidebarQuery.toLowerCase())
        : true;

      const isCompleted = $sidebarFilter === 'completed'
        ? $completedVideos.includes(item['watchId'])
        : $sidebarFilter === 'incomplete'
          ? !$completedVideos.includes(item['watchId'])
          : true;

      return nameMatch && isCompleted;
    }),
    $sidebarSort,
    $completedVideos
  );
</script>
