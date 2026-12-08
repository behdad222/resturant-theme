/**
 * Main JS file for GhostScroll behaviours
 */

var $post = $(".post");
var $first = $(".post.first");
var $last = $(".post.last");
var $fnav = $(".fixed-nav");
var $postholder = $(".post-holder");
var $sitehead = $("#site-head");

/* Globals jQuery, document */
(function ($) {
  "use strict";
  function srcTo(el) {
    window.scrollTo({
      top: el.offset().top,
      behavior: "smooth"
    });
    if (el.attr("id") && history.replaceState) {
      history.replaceState(null, "", "#" + el.attr("id"));
    }
  }
  function srcToAnchorWithTitle(str) {
    var $el = $("#" + str);
    if ($el.length) {
      srcTo($el);
    }
  }
  $(document).ready(function () {
    // ========== Instant Menu Search & Filter ==========
    var $searchInput = $("#menu-search-input");
    var $searchClearBtn = $("#menu-search-clear");
    var $filterChips = $(".filter-chip");
    var $noResults = $("#search-no-results");
    var $resetBtn = $("#search-reset-btn");
    var activeFilter = "all";

    // Fixed Top Nav Search Elements
    var $fixedNavSearchBtn = $("#fixed-nav-search-btn");
    var $fixedNavWrapper = $(".fixed-nav-wrapper");
    var $fixedNavSearchBar = $("#fixed-nav-search-bar");
    var $fixedSearchInput = $("#fixed-menu-search-input");
    var $fixedSearchClearBtn = $("#fixed-search-clear");
    var $fixedCloseBtn = $("#fixed-nav-search-close");

    function updateClearButtons(query) {
      if (query && query.trim().length > 0) {
        $searchClearBtn.css("display", "inline-flex");
        $fixedSearchClearBtn.css("display", "inline-flex");
      } else {
        $searchClearBtn.hide();
        $fixedSearchClearBtn.hide();
      }
    }

    function normalizeText(str) {
      if (!str) return "";
      return str.toString()
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670]/g, "") // remove arabic diacritics
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/ة/g, "ه")
        .replace(/آ/g, "ا")
        .replace(/أ/g, "ا")
        .replace(/إ/g, "ا")
        .replace(/قلیون/g, "قلیان") // normalize colloquial "قلیون" to "قلیان"
        .replace(/قلیو/g, "قلیا")
        .replace(/\u200c/g, " ") // normalize Persian ZWNJ (half-space) to space
        .replace(/\s+/g, " ")
        .trim();
    }

    function filterMenu() {
      var rawQuery = ($searchInput.val() || "");
      var query = normalizeText(rawQuery);
      var queryTerms = query.length > 0 ? query.split(/\s+/).filter(Boolean) : [];

      updateClearButtons(rawQuery);

      if (rawQuery.length > 0) {
        $fixedNavSearchBtn.addClass("has-query");
      } else {
        if (activeFilter === "all") {
          $fixedNavSearchBtn.removeClass("has-query");
        }
      }

      var totalVisibleItems = 0;
      var isFiltering = queryTerms.length > 0 || activeFilter !== "all";

      $(".post-holder").each(function () {
        var $holder = $(this);
        var $grid = $holder.find(".menu-items-grid");

        // If this section has no menu items (e.g. contact section)
        if (!$grid.length) {
          if (isFiltering) {
            $holder.hide();
          } else {
            $holder.show();
          }
          return;
        }

        var categoryTitle = normalizeText($holder.attr("data-category") || $holder.find(".post-title").text() || "");
        var categoryId = normalizeText($holder.attr("data-category-id") || "");

        var visibleInCategory = 0;

        $grid.find(".menu-item-card").each(function () {
          var $card = $(this);
          var name = normalizeText($card.attr("data-name") || "");
          var desc = normalizeText($card.attr("data-desc") || "");
          var ingredients = normalizeText($card.attr("data-ingredients") || "");
          var cardCategory = normalizeText($card.attr("data-category") || "");
          var isSpecial = ($card.attr("data-special") === "true");
          var isVegan = ($card.attr("data-vegan") === "true");

          var matchesQuery = true;
          if (queryTerms.length > 0) {
            var cardSearchable = categoryTitle + " " + categoryId + " " + name + " " + desc + " " + ingredients + " " + cardCategory;
            matchesQuery = queryTerms.every(function (term) {
              return cardSearchable.indexOf(term) !== -1;
            });
          }

          var matchesChip = true;
          if (activeFilter === "special") {
            matchesChip = isSpecial;
          } else if (activeFilter === "vegan") {
            matchesChip = isVegan;
          }

          if (matchesQuery && matchesChip) {
            $card.show();
            visibleInCategory++;
            totalVisibleItems++;
          } else {
            $card.hide();
          }
        });

        if (visibleInCategory > 0) {
          $holder.show();
        } else {
          $holder.hide();
        }
      });

      if (totalVisibleItems === 0 && isFiltering) {
        $noResults.fadeIn("fast");
      } else {
        $noResults.hide();
      }
    }

    function resetSearch() {
      $searchInput.val("");
      $fixedSearchInput.val("");
      updateClearButtons("");
      $filterChips.removeClass("active");
      $('.filter-chip[data-filter="all"]').addClass("active");
      activeFilter = "all";
      $fixedNavSearchBtn.removeClass("has-query");
      $noResults.hide();

      if ($fixedNavSearchBar.is(":visible")) {
        $fixedNavSearchBar.hide();
        $fixedNavWrapper.css("display", "flex");
      }

      filterMenu();
    }

    // Helper: horizontally center an item inside the top nav bar without affecting page vertical scroll
    function centerNavItem(el) {
      var container = document.querySelector(".fn-items-container");
      if (!container || !el) return;
      var containerRect = container.getBoundingClientRect();
      var elRect = el.getBoundingClientRect();
      var delta = (elRect.left + elRect.width / 2) - (containerRect.left + containerRect.width / 2);
      container.scrollBy({ left: delta, behavior: "smooth" });
    }

    // Cover arrow button smooth scroll
    $("#header-arrow").on("click", function (e) {
      e.preventDefault();
      $(this).trigger("blur");
      resetSearch();
      var $target = $(".post.first");
      if (!$target.length) {
        $target = $(".post").first();
      }
      if ($target.length) {
        var offsetTop = $target.offset().top - 60;
        window.scrollTo({ top: offsetTop, behavior: "smooth" });
      }
    });

    // Cover menu buttons smooth scroll
    $("a.btn.site-menu").on("click", function (e) {
      $(this).trigger("blur");
      resetSearch();
      var anchor = $(this).data("title-anchor");
      if (anchor) {
        var $el = $("#" + anchor);
        if ($el.length) {
          e.preventDefault();
          var offsetTop = $el.offset().top - 60;
          window.scrollTo({ top: offsetTop, behavior: "smooth" });
        }
      }
    });

    $(".post.last").next(".post-after").hide();

    if ($sitehead.length) {
      $(window).scroll(function () {
        var w = $(window).scrollTop();
        var g = $sitehead.offset().top;
        var h = $sitehead.offset().top + $sitehead.height() - 100;

        if (w >= Math.floor(g) && w <= Math.ceil(h)) {
          $(".fixed-nav").fadeOut("fast");
        } else {
          $(".fixed-nav").css("display", "flex").fadeIn("fast");
        }

        var isNearBottom = ($(window).height() + w) >= ($(document).height() - $(".site-footer").height() - 40);

        if (isNearBottom) {
          var $lastNav = $(".fn-item").not("[href*='site-head']").last();
          if ($lastNav.length && !$lastNav.hasClass("active")) {
            $(".fn-item").removeClass("active");
            $lastNav.addClass("active");
            centerNavItem($lastNav[0]);
          }
        } else {
          var activeIndex = null;
          $(".post[data-item-index]").each(function () {
            var f = $(this).offset().top - 90;
            var b = f + $(this).outerHeight();
            var a = $(this)
              .parent(".post-holder")
              .prev(".post-holder")
              .find(".post-after");

            if (w >= f && w < b) {
              activeIndex = $(this).attr("data-item-index");
              a.fadeOut("slow");
            } else {
              a.fadeIn("slow");
            }
          });

          if (activeIndex) {
            var $activeItem = $(".fn-item[data-item-index='" + activeIndex + "']");
            if ($activeItem.length && !$activeItem.hasClass("active")) {
              $(".fn-item").removeClass("active");
              $activeItem.addClass("active");
              centerNavItem($activeItem[0]);
            }
          }
        }
      });

      $(".fn-item").on("click", function (e) {
        var $btn = $(this);
        $btn.trigger("blur");
        var itemIdx = $btn.attr("data-item-index");
        var href = $btn.attr("href");

        if (href === "./#site-head" || href === "#site-head") {
          e.preventDefault();
          $(".fn-item").removeClass("active");
          $btn.addClass("active");
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        if (itemIdx) {
          resetSearch();
          var $targetPost = $(".post[data-item-index='" + itemIdx + "']");
          if ($targetPost.length) {
            e.preventDefault();
            $(".fn-item").removeClass("active");
            $btn.addClass("active");
            centerNavItem(this);
            var offsetTop = $targetPost.offset().top - 60;
            window.scrollTo({ top: offsetTop, behavior: "smooth" });
            return;
          }
        }

        centerNavItem(this);
      });

      // Enable smooth horizontal scrolling with mouse wheel over top categories bar
      var fnItemsContainer = document.querySelector(".fn-items-container");
      if (fnItemsContainer) {
        fnItemsContainer.addEventListener("wheel", function (e) {
          if (fnItemsContainer.scrollWidth <= fnItemsContainer.clientWidth) return;
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && !e.shiftKey) {
            e.preventDefault();
            var isRtl = document.dir === "rtl" || $("body").css("direction") === "rtl";
            fnItemsContainer.scrollBy({
              left: isRtl ? -e.deltaY : e.deltaY,
              behavior: "auto"
            });
          }
        }, { passive: false });
      }
    }

    var ulLiIcon = getComputedStyle(document.documentElement).getPropertyValue('--ul-li-icon');
    if (ulLiIcon.length > 0) {
      $('ul').addClass("fa-ul");
      $("ul li").prepend('<span class="fa-li"><i class="fa ' + ulLiIcon + '"></i></span>');
    }
    $("blockquote p").prepend('<span class="quo fa fa-quote-left"></span>');
    $("blockquote p").append('<span class="quo fa fa-quote-right"></span>');

    // Toggle Fixed Nav Search
    $fixedNavSearchBtn.on("click", function (e) {
      e.preventDefault();
      $fixedNavWrapper.hide();
      $fixedNavSearchBar.css("display", "flex").hide().fadeIn(200);
      var currentVal = $searchInput.val() || "";
      $fixedSearchInput.val(currentVal);
      updateClearButtons(currentVal);
      setTimeout(function () {
        $fixedSearchInput.focus();
      }, 50);
    });

    // Close button (x) on fixed search bar resets search and shows all items
    $fixedCloseBtn.on("click", function (e) {
      e.preventDefault();
      resetSearch();
    });

    // Clear buttons (x) inside search inputs
    $searchClearBtn.on("click", function (e) {
      e.preventDefault();
      $searchInput.val("");
      $fixedSearchInput.val("");
      updateClearButtons("");
      $filterChips.removeClass("active");
      $('.filter-chip[data-filter="all"]').addClass("active");
      activeFilter = "all";
      filterMenu();
      $searchInput.focus();
    });

    $fixedSearchClearBtn.on("click", function (e) {
      e.preventDefault();
      $searchInput.val("");
      $fixedSearchInput.val("");
      updateClearButtons("");
      $filterChips.removeClass("active");
      $('.filter-chip[data-filter="all"]').addClass("active");
      activeFilter = "all";
      filterMenu();
      $fixedSearchInput.focus();
    });

    // Escape key closes search bar or clears search
    $(document).on("keydown", function (e) {
      if (e.key === "Escape") {
        if ($fixedNavSearchBar.is(":visible")) {
          $fixedCloseBtn.trigger("click");
        } else if ($searchInput.is(":focus") && $searchInput.val().length > 0) {
          $searchClearBtn.trigger("click");
        }
      }
    });

    // Fixed Search input events
    $fixedSearchInput.on("input keyup paste search change", function () {
      var val = $fixedSearchInput.val();
      $searchInput.val(val);
      filterMenu();
    });

    // Main page search input events
    $searchInput.on("input keyup paste search change", function () {
      var val = $searchInput.val();
      $fixedSearchInput.val(val);
      filterMenu();
    });

    $filterChips.on("click", function () {
      $filterChips.removeClass("active");
      $(this).addClass("active");
      activeFilter = $(this).data("filter");
      filterMenu();
      $(this).trigger("blur");
    });

    $resetBtn.on("click", function () {
      resetSearch();
      $(this).trigger("blur");
    });

    // Item Image Lightbox Modal
    var lightboxModal = document.getElementById("item-lightbox-modal");
    if (lightboxModal) {
      var lbImg = document.getElementById("lightbox-item-img");
      var lbTitle = document.getElementById("lightbox-item-title");
      var lbSubtitle = document.getElementById("lightbox-item-subtitle");
      var lbPrice = document.getElementById("lightbox-item-price");
      var lbDesc = document.getElementById("lightbox-item-desc");
      var lbBadges = document.getElementById("lightbox-item-badges");
      var lbIngredients = document.getElementById("lightbox-item-ingredients");
      var lbStage = lightboxModal.querySelector(".item-lightbox-stage");
      var lbDragHandle = lightboxModal.querySelector(".item-lightbox-drag-handle");

      function openItemLightbox(card) {
        if (!card) return;
        var img = card.querySelector(".menu-item-image");
        if (!img) return;

        var titleEl = card.querySelector(".menu-item-title");
        var subtitleEl = card.querySelector(".menu-item-subtitle-en");
        var priceEl = card.querySelector(".menu-item-price");
        var descEl = card.querySelector(".menu-item-description");
        var badgeEls = card.querySelectorAll(".menu-item-img-wrapper .badge-vegan, .menu-item-img-wrapper .badge-special-pill");
        var ingredientEls = card.querySelectorAll(".ingredient-tag");

        if (lbImg) {
          lbImg.src = img.getAttribute("src") || "";
          lbImg.alt = img.getAttribute("alt") || "";
        }
        if (lbTitle) lbTitle.textContent = titleEl ? titleEl.textContent.trim() : "";
        if (lbSubtitle) {
          var subText = subtitleEl ? subtitleEl.textContent.trim() : "";
          lbSubtitle.textContent = subText;
          lbSubtitle.style.display = subText ? "" : "none";
        }
        if (lbPrice) {
          lbPrice.innerHTML = priceEl ? priceEl.innerHTML : "";
          lbPrice.style.display = priceEl ? "" : "none";
        }
        if (lbDesc) lbDesc.textContent = descEl ? descEl.textContent.trim() : "";

        if (lbBadges) {
          lbBadges.innerHTML = "";
          badgeEls.forEach(function (badge) {
            lbBadges.appendChild(badge.cloneNode(true));
          });
        }

        if (lbIngredients) {
          lbIngredients.innerHTML = "";
          ingredientEls.forEach(function (tag) {
            lbIngredients.appendChild(tag.cloneNode(true));
          });
        }

        if (typeof lightboxModal.showModal === "function") {
          if (!lightboxModal.open) lightboxModal.showModal();
        } else {
          lightboxModal.setAttribute("open", "");
        }
        if (typeof lightboxModal.focus === "function") {
          lightboxModal.focus({ preventScroll: true });
        }
      }

      function closeItemLightbox() {
        if (typeof lightboxModal.close === "function") {
          if (lightboxModal.open) lightboxModal.close();
        } else {
          lightboxModal.removeAttribute("open");
        }
      }

      $(document).on("click", ".menu-item-card.has-image", function (e) {
        if (e.target.closest("a, button")) return;
        e.preventDefault();
        openItemLightbox(this);
      });

      $(document).on("keydown", ".menu-item-card.has-image", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openItemLightbox(this);
        }
      });

      if (lbStage) {
        lbStage.addEventListener("click", closeItemLightbox);
      }

      if (lbDragHandle) {
        lbDragHandle.addEventListener("click", closeItemLightbox);
      }

      lightboxModal.addEventListener("click", function (e) {
        var rect = lightboxModal.getBoundingClientRect();
        var isInDialog =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        if (!isInDialog) {
          closeItemLightbox();
        }
      });

      lightboxModal.addEventListener("wheel", function (e) {
        if (lightboxModal.open) e.preventDefault();
      }, { passive: false });

      lightboxModal.addEventListener("touchmove", function (e) {
        if (lightboxModal.open) e.preventDefault();
      }, { passive: false });
    }
  });

  $post.each(function () {
    var postText = $(this).html();
    var fa = [];
    for (var i = 0; i < icons.length; i++) {
      fa[i] = {};
      fa[i].str = "@" + icons[i] + "@";
      fa[i].icon = icons[i];
      fa[i].int = postText.search(fa[i].str);

      if (fa[i].int > -1) {
        fa[i].count = postText.match(new RegExp(fa[i].str, "g")).length;
        for (var j = 0; j < fa[i].count; j++) {
          $(this).html(
            $(this)
              .html()
              .replace(fa[i].str, "<i class='fa " + fa[i].icon + "'></i>")
          );
        }
      }
    }
  });

  // Register Service Worker for PWA
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }
})(jQuery);
