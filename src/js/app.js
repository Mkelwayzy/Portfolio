
    let currentLang = "en";
    let cmsBlogPosts = null;
    let resumeCountryFilter = "ALL";
    let partnersSectorFilter = "ALL";
    let activeProjectId = 1;

    // ==================== ADMIN CMS STATE & PERSISTENCE ====================
    const CMS_STORAGE_KEY = "mk_studio_cms_state_v1";
    const CMS_CONTENT_TABLE = "portfolio_content";
    const CMS_MEDIA_BUCKET = "portfolio-assets";
    const CMS_PROJECT_COVER_ASPECT_VERSION = 1;
    const CMS_ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/svg+xml"]);
    const CMS_PROJECT_PDF_TYPE = "application/pdf";
    const CMS_PROJECT_PDF_MAX_BYTES = 100 * 1024 * 1024;
    const CMS_PROJECT_VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);
    const CMS_PROJECT_MEDIA_MAX_BYTES = 100 * 1024 * 1024;
    const CMS_MEDIA_ASPECTS = ["aspect-auto", "aspect-[4/3]", "aspect-[9/16]", "aspect-video", "aspect-square", "aspect-[3/4]", "aspect-[21/9]"];
    const CMS_PROJECT_COUNTRIES = [
      { value: "Egypt", arabic: "مصر" },
      { value: "Saudi Arabia", arabic: "السعودية" },
      { value: "Kuwait", arabic: "الكويت" },
      { value: "Oman", arabic: "عُمان" }
    ];
    const supabaseConfig = window.PORTFOLIO_SUPABASE_CONFIG;
    let supabaseClient = window.supabase?.createClient && supabaseConfig?.url && supabaseConfig?.publishableKey
      ? window.supabase.createClient(supabaseConfig.url, supabaseConfig.publishableKey)
      : null;
    const optionalScriptLoads = new Map();
    let supabaseInitializationPromise = null;
    let isAdminAuthenticated = false;
    let cmsRemoteStateLoaded = false;
    let cmsRemoteStateExists = false;
    let cmsPortfolioContentReady = false;
    let cmsProjectsLoadState = "pending";
    let lastCmsSaveError = "";

    function hideSiteLoader() {
      const loader = document.getElementById("siteLoader");
      if (!loader) return;
      loader.classList.add("is-hidden");
      window.setTimeout(() => loader.remove(), 300);
    }

    function loadOptionalScript(src) {
      if (optionalScriptLoads.has(src)) return optionalScriptLoads.get(src);
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`Unable to load ${src}.`));
        document.head.appendChild(script);
      }).catch((error) => {
        optionalScriptLoads.delete(src);
        throw error;
      });
      optionalScriptLoads.set(src, promise);
      return promise;
    }

    function initializeSupabaseClient() {
      if (supabaseClient) return Promise.resolve(supabaseClient);
      if (!supabaseConfig?.url || !supabaseConfig?.publishableKey) {
        return Promise.reject(new Error("Supabase is not configured."));
      }
      if (!supabaseInitializationPromise) {
        supabaseInitializationPromise = loadOptionalScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2")
          .then(() => {
            if (!window.supabase?.createClient) {
              throw new Error("The Supabase client library did not initialize.");
            }
            supabaseClient = window.supabase.createClient(supabaseConfig.url, supabaseConfig.publishableKey);
            return supabaseClient;
          })
          .catch((error) => {
            supabaseInitializationPromise = null;
            throw error;
          });
      }
      return supabaseInitializationPromise;
    }

    const defaultCmsConfig = {
      studioTagEn: "Mostafa Khaled Studio",
      studioTagAr: "استوديو مصطفى خالد",
      heroTitleEn: "Express Your Brand with\nOur Visual Craft",
      heroTitleAr: "عبّر عن علامتك التجارية\nبإبداع بصري متقن",
      heroSubEn: "Showcase your identity with strategic brand systems and photorealistic 3D product visuals crafted for impact.",
      heroSubAr: "أبرز هوية مشروعك بأنظمة بصرية متكاملة وتصميمات منتجات ثلاثية الأبعاد عالية الواقعية.",
      aboutBioEn: "Senior 2D & 3D Graphic Designer with extensive experience across the Egyptian and Saudi markets. Currently specializing as a 3D Designer, bringing strong creative vision and technical expertise to every brand and visual project.",
      aboutBioAr: "مصمم جرافيك أول ثنائي وثلاثي الأبعاد (Senior 2D & 3D Graphic Designer) بخبرة واسعة في السوق المصري والسعودي. أتخصص حالياً في التصميم ثلاثي الأبعاد والـ CGI وبناء الهويات البصرية، وأجمع بين الرؤية الفنية والخبرة التقنية في كل مشروع أعمل عليه.",
      aboutTitleEn: "Hello, I'm Mostafa Khaled",
      aboutTitleAr: "مرحباً، أنا مصطفى خالد",
      aboutStatusEn: "MK STUDIO • Available for Projects & Creative Direction",
      aboutStatusAr: "MK STUDIO • متاح للمشاريع والاستشارات الإبداعية",
      resumeTitleEn: "Mostafa Khaled — Senior 2D & 3D Designer",
      resumeTitleAr: "مصطفى خالد — مصمم جرافيك أول ومصمم 3D",
      resumeIntroEn: "Extensive creative leadership in brand identity systems, 3D product visualization, and photorealistic CGI across Saudi Arabia and Egypt.",
      resumeIntroAr: "خبرة واسعة في بناء الهويات البصرية وتصميم المنتجات ثلاثية الأبعاد والـ CGI للوكالات والشركات في المملكة العربية السعودية ومصر.",
      partnersTitleEn: "Brands That Trusted Our Visual Craft",
      partnersTitleAr: "علامات تجارية وثقت برؤيتنا الإبداعية",
      waNumber: "201002779252",
      waDisplay: "+20 100 277 9252",
      email: "mkelwayzy@gmail.com",
      behanceUrl: "https://www.behance.net/Mkelwayzy",
      socialHandle: "Behance & Socials (@MKELWAYZY)",
      primaryColor: "#111214",
      bgColor: "#f5f5f6",
      mutedColor: "#5A5C60",
      customLogoDataUrl: "",
      customLogoText: ""
    };

    let cmsConfig = { ...defaultCmsConfig };

    function getCmsStateSnapshot() {
      return {
        projectCoverAspectVersion: CMS_PROJECT_COVER_ASPECT_VERSION,
        config: { ...cmsConfig },
        projects: portfolioProjects,
        experience: experienceData,
        software: softwareList,
        education: educationData,
        expertise: expertiseTags,
        partners: partnersData,
        partnerSectors,
        partnerStats,
        resumeStats,
        aboutStats,
        aboutPillars,
        aboutTags,
        ...(Array.isArray(cmsBlogPosts) ? { blogPosts: cmsBlogPosts } : {})
      };
    }

    function applyCmsState(parsed) {
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { repairedProjectIds: false, migratedProjectCoverAspects: false };
      }
      if (Array.isArray(parsed.blogPosts)) {
        cmsBlogPosts = parsed.blogPosts.filter((post) => post && typeof post === "object" && post.id);
        window.__cmsBlogPosts = cmsBlogPosts;
        window.dispatchEvent(new Event("cms-blog-updated"));
      }
      let repairedProjectIds = false;
      const migratedProjectCoverAspects = parsed.projectCoverAspectVersion !== CMS_PROJECT_COVER_ASPECT_VERSION;
      if (parsed.config && typeof parsed.config === "object" && !Array.isArray(parsed.config)) {
        const publicConfig = { ...parsed.config };
        delete publicConfig.passcode;
        if (typeof publicConfig.email === "string" && /^mkalwayzy@gmail\.com$/i.test(publicConfig.email.trim())) publicConfig.email = "mkelwayzy@gmail.com";
        cmsConfig = { ...defaultCmsConfig, ...publicConfig };
      }
      if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        const validProjects = parsed.projects.filter((project) => project && typeof project === "object" && !Array.isArray(project));
        if (validProjects.length > 0) {
          cmsPortfolioContentReady = true;
          cmsProjectsLoadState = "ready";
          const nextAvailableId = validProjects.reduce((max, project) => {
            const id = Number(project.id);
            return Number.isSafeInteger(id) && id > 0 ? Math.max(max, id) : max;
          }, 0) + 1;
          const usedIds = new Set();
          let nextId = nextAvailableId;
          portfolioProjects = validProjects.map((project) => {
            const id = Number(project.id);
            if (Number.isSafeInteger(id) && id > 0 && !usedIds.has(id)) {
              usedIds.add(id);
              return {
                ...project,
                id,
                ...(migratedProjectCoverAspects ? { coverAspect: "aspect-[3/4]" } : {})
              };
            }
            while (usedIds.has(nextId)) nextId += 1;
            repairedProjectIds = true;
            usedIds.add(nextId);
            return {
              ...project,
              id: nextId++,
              ...(migratedProjectCoverAspects ? { coverAspect: "aspect-[3/4]" } : {})
            };
          });
        }
      }
      if (Array.isArray(parsed.experience)) experienceData = parsed.experience;
      if (Array.isArray(parsed.software)) softwareList = parsed.software;
      if (parsed.education && typeof parsed.education === "object" && !Array.isArray(parsed.education)) {
        educationData = { ...educationData, ...parsed.education };
      }
      if (Array.isArray(parsed.expertise)) expertiseTags = parsed.expertise;
      if (Array.isArray(parsed.partners)) partnersData = parsed.partners;
      if (Array.isArray(parsed.partnerSectors)) partnerSectors = parsed.partnerSectors;
      if (Array.isArray(parsed.partnerStats)) partnerStats = parsed.partnerStats;
      if (Array.isArray(parsed.resumeStats)) resumeStats = parsed.resumeStats;
      if (Array.isArray(parsed.aboutStats)) aboutStats = parsed.aboutStats;
      if (Array.isArray(parsed.aboutPillars)) aboutPillars = parsed.aboutPillars;
      if (Array.isArray(parsed.aboutTags)) aboutTags = parsed.aboutTags;
      return { repairedProjectIds, migratedProjectCoverAspects };
    }

    function getDataUrlByteLength(dataUrl) {
      const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
      const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
      return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
    }

    async function uploadCmsDataUrl(dataUrl, onProgress) {
      if (!supabaseClient || !isAdminAuthenticated) {
        throw new Error("Sign in as an authorized administrator before uploading project files.");
      }
      const response = await fetch(dataUrl);
      if (!response.ok) throw new Error("Unable to read an uploaded project file.");
      const blob = await response.blob();
      if (!CMS_ALLOWED_IMAGE_TYPES.has(blob.type) && blob.type !== CMS_PROJECT_PDF_TYPE) {
        throw new Error("Use a JPEG, PNG, WebP, AVIF, GIF, SVG image, or PDF document.");
      }
      const extensions = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/svg+xml": "svg",
        "image/webp": "webp",
        "image/gif": "gif",
        "image/avif": "avif",
        [CMS_PROJECT_PDF_TYPE]: "pdf"
      };
      const maxSize = blob.type === CMS_PROJECT_PDF_TYPE ? CMS_PROJECT_PDF_MAX_BYTES : 15 * 1024 * 1024;
      if (blob.size > maxSize) {
        throw new Error(blob.type === CMS_PROJECT_PDF_TYPE
          ? "PDF files must be 100 MB or smaller."
          : "Images must be 15 MB or smaller.");
      }
      const extension = extensions[blob.type] || "img";
      const randomId = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const path = `${randomId}.${extension}`;
      const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session?.access_token) {
        throw new Error("Your administrator session expired. Sign in again before uploading project files.");
      }
      const uploadUrl = `${supabaseConfig.url.replace(/\/+$/, "")}/storage/v1/object/${encodeURIComponent(CMS_MEDIA_BUCKET)}/${encodeURIComponent(path)}`;
      await new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.timeout = 60000;
        request.open("POST", uploadUrl);
        request.setRequestHeader("apikey", supabaseConfig.publishableKey);
        request.setRequestHeader("Authorization", `Bearer ${sessionData.session.access_token}`);
        request.setRequestHeader("Content-Type", blob.type);
        request.setRequestHeader("cache-control", "max-age=31536000");
        request.setRequestHeader("x-upsert", "false");
        request.upload.addEventListener("progress", (event) => {
          if (onProgress) onProgress(event.loaded, event.lengthComputable ? event.total : blob.size);
        });
        request.addEventListener("load", () => {
          if (request.status >= 200 && request.status < 300) {
            resolve();
            return;
          }
          let response = {};
          try {
            response = JSON.parse(request.responseText);
          } catch {
            // Use the HTTP status when Storage returns a non-JSON error.
          }
          reject(new Error(response.message || response.error || `Project file upload failed (HTTP ${request.status}).`));
        });
        request.addEventListener("error", () => reject(new Error("Network error while uploading a project file.")));
        request.addEventListener("abort", () => reject(new Error("Project file upload was cancelled.")));
        request.addEventListener("timeout", () => reject(new Error("Project file upload timed out. Try a smaller image or a stronger connection.")));
        request.send(blob);
      });
      const { data } = supabaseClient.storage.from(CMS_MEDIA_BUCKET).getPublicUrl(path);
      return data.publicUrl;
    }

    async function uploadCmsResumableFile(file, path, onProgress) {
      if (!supabaseClient || !isAdminAuthenticated) {
        throw new Error("Sign in as an authorized administrator before uploading project files.");
      }
      if (!window.tus?.Upload) {
        await loadOptionalScript("https://cdn.jsdelivr.net/npm/tus-js-client@4/dist/tus.min.js");
      }
      if (!window.tus?.Upload) {
        throw new Error("The resumable upload component did not initialize.");
      }
      const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session?.access_token) {
        throw new Error("Your administrator session expired. Sign in again before uploading project files.");
      }

      const uploadUrl = `${supabaseConfig.url.replace(/\/+$/, "")}/storage/v1/upload/resumable`;
      const contentType = file.type || (path.toLowerCase().endsWith(".pdf") ? CMS_PROJECT_PDF_TYPE : "");
      if (!contentType) throw new Error("The project media file type could not be determined.");
      await new Promise((resolve, reject) => {
        const upload = new window.tus.Upload(file, {
          endpoint: uploadUrl,
          chunkSize: 6 * 1024 * 1024,
          retryDelays: [0, 3000, 5000, 10000, 20000],
          uploadDataDuringCreation: true,
          removeFingerprintOnSuccess: true,
          headers: {
            authorization: `Bearer ${sessionData.session.access_token}`,
            apikey: supabaseConfig.publishableKey,
            "x-upsert": "false"
          },
          metadata: {
            bucketName: CMS_MEDIA_BUCKET,
            objectName: path,
            contentType,
            cacheControl: "31536000"
          },
          onError: reject,
          onProgress: (bytesUploaded, bytesTotal) => {
            if (onProgress) onProgress(bytesUploaded, bytesTotal);
          },
          onSuccess: resolve
        });
        upload.findPreviousUploads().then((previousUploads) => {
          if (previousUploads.length) upload.resumeFromPreviousUpload(previousUploads[0]);
          upload.start();
        }).catch(reject);
      });

      const { data } = supabaseClient.storage.from(CMS_MEDIA_BUCKET).getPublicUrl(path);
      return data.publicUrl;
    }

    async function uploadCmsPdfFile(file, path, onProgress) {
      return uploadCmsResumableFile(file, path, onProgress);
    }

    async function prepareCmsStateForRemote(onUploadProgress) {
      const snapshot = JSON.parse(JSON.stringify(getCmsStateSnapshot()));
      const uploadedFiles = new Map();
      const mediaDataUrls = new Set();
      const collectMedia = (value) => {
        if (typeof value === "string" && (value.startsWith("data:image/") || value.startsWith("data:application/pdf;"))) {
          mediaDataUrls.add(value);
        }
      };
      collectMedia(snapshot.config.customLogoDataUrl);
      for (const project of snapshot.projects) {
        collectMedia(project.imageUrl);
        collectMedia(project.pdfUrl);
        if (Array.isArray(project.pdfFiles)) project.pdfFiles.forEach((pdf) => collectMedia(pdf?.url));
        if (Array.isArray(project.gallery)) project.gallery.forEach(collectMedia);
        if (Array.isArray(project.mediaBlocks)) project.mediaBlocks.forEach((block) => collectMedia(block.url));
      }

      const totalBytes = Array.from(mediaDataUrls).reduce((sum, dataUrl) => sum + getDataUrlByteLength(dataUrl), 0);
      let completedBytes = 0;
      let fileIndex = 0;
      for (const dataUrl of mediaDataUrls) {
        fileIndex += 1;
        const imageSize = getDataUrlByteLength(dataUrl);
        if (onUploadProgress) {
          onUploadProgress({
            loaded: completedBytes,
            total: totalBytes,
            fileIndex,
            fileCount: mediaDataUrls.size
          });
        }
        uploadedFiles.set(dataUrl, await uploadCmsDataUrl(dataUrl, (loaded) => {
          if (onUploadProgress) {
            onUploadProgress({
              loaded: completedBytes + loaded,
              total: totalBytes,
              fileIndex,
              fileCount: mediaDataUrls.size
            });
          }
        }));
        completedBytes += imageSize;
      }

      const prepareMedia = (value) => uploadedFiles.get(value) || value;
      snapshot.config.customLogoDataUrl = prepareMedia(snapshot.config.customLogoDataUrl);
      for (const project of snapshot.projects) {
        project.imageUrl = prepareMedia(project.imageUrl);
        project.pdfUrl = prepareMedia(project.pdfUrl);
        if (Array.isArray(project.pdfFiles)) {
          project.pdfFiles = project.pdfFiles.map((pdf) => ({
            ...pdf,
            url: prepareMedia(pdf?.url)
          }));
        }
        if (Array.isArray(project.gallery)) project.gallery = project.gallery.map(prepareMedia);
        if (Array.isArray(project.mediaBlocks)) {
          project.mediaBlocks = project.mediaBlocks.map((block) => ({
            ...block,
            url: prepareMedia(block.url)
          }));
        }
      }
      if (mediaDataUrls.size && onUploadProgress) {
        onUploadProgress({ loaded: totalBytes, total: totalBytes, fileIndex: mediaDataUrls.size, fileCount: mediaDataUrls.size, saving: true });
      }
      return snapshot;
    }

    window.__cmsBlogBridge = {
      canEdit: () => Boolean(isAdminAuthenticated && cmsRemoteStateLoaded),
      upload: (file, path, onProgress) => uploadCmsResumableFile(file, path, onProgress),
      save: async (posts) => {
        const previous = cmsBlogPosts;
        cmsBlogPosts = posts;
        const ok = await saveCmsState();
        if (!ok) cmsBlogPosts = previous;
        return ok;
      },
      error: () => lastCmsSaveError,
      projectCount: () => (Array.isArray(portfolioProjects) ? portfolioProjects.length : 0),
      lastEdit: async () => {
        try {
          if (!supabaseClient) return null;
          const { data } = await supabaseClient.from(CMS_CONTENT_TABLE).select("updated_at").eq("id", 1).maybeSingle();
          return data && data.updated_at ? data.updated_at : null;
        } catch (e) { return null; }
      }
    };

    async function saveCmsState(onUploadProgress) {
      lastCmsSaveError = "";
      if (!supabaseClient) {
        lastCmsSaveError = "Supabase is not configured.";
        showCmsToast(`${lastCmsSaveError} Portfolio changes were not published.`);
        return false;
      }
      if (!isAdminAuthenticated) {
        lastCmsSaveError = "Sign in as an authorized administrator before publishing changes.";
        showCmsToast(lastCmsSaveError);
        return false;
      }
      if (!cmsRemoteStateLoaded) {
        lastCmsSaveError = "Portfolio content could not be verified online. Reload before publishing to avoid overwriting existing content.";
        showCmsToast(lastCmsSaveError);
        return false;
      }
      try {
        const content = await Promise.race([
          prepareCmsStateForRemote(onUploadProgress),
          new Promise((_, reject) => {
            setTimeout(() => reject(new Error("Publishing timed out. Check the image sizes and network connection.")), 90000);
          })
        ]);
        const { error } = await supabaseClient
          .from(CMS_CONTENT_TABLE)
          .upsert({ id: 1, content, updated_at: new Date().toISOString() }, { onConflict: "id" });
        if (error) throw error;
        applyCmsState(content);
        cmsRemoteStateExists = true;
        try {
          localStorage.removeItem(CMS_STORAGE_KEY);
        } catch (cacheError) {
          console.error("Unable to clear the old local portfolio cache after publishing.", cacheError);
        }
        return true;
      } catch (error) {
        console.error("Unable to publish portfolio changes to Supabase.", error);
        lastCmsSaveError = getCmsErrorMessage(error, "Supabase request failed.");
        showCmsToast(`Changes could not be published: ${lastCmsSaveError}`);
        return false;
      }
    }

    function loadCmsLocalState() {
      try {
        const raw = localStorage.getItem(CMS_STORAGE_KEY);
        if (raw) applyCmsState(JSON.parse(raw));
        else {
          const cached = localStorage.getItem("mk-content-cache");
          if (cached) applyCmsState(JSON.parse(cached));
        }
      } catch (error) {
        console.error("Unable to load the previous local portfolio cache.", error);
      }
    }

    async function loadCmsState() {
      cmsRemoteStateLoaded = false;
      try {
        let data;
        if (supabaseClient) {
          const res = await supabaseClient
            .from(CMS_CONTENT_TABLE)
            .select("content")
            .eq("id", 1)
            .maybeSingle();
          if (res.error) throw res.error;
          data = res.data;
        } else {
          const early = window.__cmsPre || fetch(`${supabaseConfig.url}/rest/v1/${CMS_CONTENT_TABLE}?select=content&id=eq.1`, { headers: { apikey: supabaseConfig.publishableKey, Accept: "application/vnd.pgrst.object+json" } });
          const resp = await early;
          if (resp.status === 406 || resp.status === 404) data = null;
          else if (!resp.ok) throw new Error(`Content request failed (${resp.status})`);
          else data = await resp.clone().json();
          try { if (data?.content) localStorage.setItem("mk-content-cache", JSON.stringify(data.content)); } catch {}
        }
        cmsRemoteStateLoaded = true;
        cmsRemoteStateExists = Boolean(data);
        if (data?.content) {
          const stateChanges = applyCmsState(data.content);
          cmsProjectsLoadState = cmsPortfolioContentReady ? "ready" : "empty";
          if (stateChanges.repairedProjectIds) {
            console.warn("Duplicate or invalid project IDs were reassigned to keep project records distinct.");
          }
          if (stateChanges.migratedProjectCoverAspects) {
            console.info("Legacy project cover proportions were updated to portrait 3:4.");
          }
          if (stateChanges.repairedProjectIds || stateChanges.migratedProjectCoverAspects) {
            const saved = isAdminAuthenticated && await saveCmsState();
            if (saved && stateChanges.migratedProjectCoverAspects) {
              showCmsToast("Project cover proportions were synchronized and published.");
            } else if (saved && stateChanges.repairedProjectIds) {
              showCmsToast("Duplicate project IDs were corrected and published.");
            } else if (!isAdminAuthenticated && stateChanges.migratedProjectCoverAspects) {
              showCmsToast("Project covers now display in portrait 3:4; sign in as an admin to sync the change online.");
            } else if (!isAdminAuthenticated && stateChanges.repairedProjectIds) {
              showCmsToast("Duplicate project IDs were corrected for display; sign in to publish the correction.");
            }
          }
        } else {
          cmsProjectsLoadState = cmsPortfolioContentReady ? "ready" : "empty";
        }
        return true;
      } catch (error) {
        cmsProjectsLoadState = cmsPortfolioContentReady ? "ready" : "error";
        console.error("Unable to load portfolio content from Supabase.", error);
        showCmsToast("Online content could not be loaded. Showing cached content when available.");
        return false;
      }
    }

    async function isSupabaseAdmin(userId) {
      const { data, error } = await supabaseClient
        .from("portfolio_admins")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    }

    async function restoreAdminSession() {
      if (!supabaseClient) return;
      try {
        const { data, error } = await supabaseClient.auth.getSession();
        if (error) throw error;
        if (!data.session) return;
        if (!await isSupabaseAdmin(data.session.user.id)) {
          const { error: signOutError } = await supabaseClient.auth.signOut();
          if (signOutError) throw signOutError;
          return;
        }
        isAdminAuthenticated = true;
      } catch (error) {
        console.error("Unable to restore the Supabase administrator session.", error);
        showCmsToast("Admin session could not be verified. Sign in again after completing the Supabase setup.");
        try {
          const { error: signOutError } = await supabaseClient.auth.signOut();
          if (signOutError) console.error("Unable to clear the unverified Supabase session.", signOutError);
        } catch (signOutError) {
          console.error("Unable to clear the unverified Supabase session.", signOutError);
        }
      }
    }

    function showCmsToast(msg) {
      const banner = document.getElementById("cmsToastBanner");
      const text = document.getElementById("cmsToastText");
      if (!banner || !text) return;
      text.textContent = msg;
      banner.classList.remove("hidden");
      setTimeout(() => banner.classList.add("hidden"), 3200);
    }

    function setCmsProjectPublishStatus(state, message = "") {
      const status = document.getElementById("cmsProjectPublishStatus");
      const icon = document.getElementById("cmsProjectPublishStatusIcon");
      const text = document.getElementById("cmsProjectPublishStatusText");
      if (!status || !icon || !text) return;
      if (!state) {
        status.classList.add("hidden");
        status.classList.remove("flex");
        return;
      }

      const styles = {
        pending: ["#eff6ff", "#1e40af", "…"],
        success: ["#f0fdf4", "#166534", "✓"],
        error: ["#fef2f2", "#991b1b", "✕"]
      };
      const style = styles[state];
      if (!style) return;
      const [backgroundColor, textColor, symbol] = style;
      status.classList.remove("hidden");
      status.classList.add("flex");
      status.style.backgroundColor = backgroundColor;
      status.style.color = textColor;
      icon.textContent = symbol;
      text.textContent = message;
    }

    function getCmsErrorMessage(error, fallback) {
      if (typeof error === "string" && error.trim()) return error;
      if (typeof error?.message === "string" && error.message.trim()) return error.message;
      return fallback;
    }

    function applyCmsThemeAndContact() {
      // Apply Brand Colors via CSS Variables
      document.documentElement.style.setProperty("--brand-primary", cmsConfig.primaryColor || "#111214");
      document.documentElement.style.setProperty("--brand-bg", cmsConfig.bgColor || "#f5f5f6");
      document.documentElement.style.setProperty("--brand-muted", cmsConfig.mutedColor || "#5A5C60");

      // Apply Custom Logo or Default Signature SVG
      const customWrap = document.getElementById("customLogoWrapper");
      const customImg = document.getElementById("customLogoImg");
      const customTxt = document.getElementById("customLogoText");
      const sigSvg = document.getElementById("defaultSignatureSvg");

      if (cmsConfig.customLogoDataUrl && customWrap && customImg && sigSvg) {
        customImg.src = String(cmsConfig.customLogoDataUrl).replace("https://anvadgrhanqewgxygisg.supabase.co/storage/v1/object/public/portfolio-assets/fe2ecb39-433b-4043-b1af-a0bf58eba0b7.svg", "/assets/cdn/fe2ecb39-433b-4043-b1af-a0bf58eba0b7.svg");
        if (customTxt) customTxt.textContent = cmsConfig.customLogoText || "";
        customWrap.classList.remove("hidden");
        customWrap.classList.add("flex");
        sigSvg.classList.add("hidden");
      } else if (customWrap && sigSvg) {
        customWrap.classList.add("hidden");
        customWrap.classList.remove("flex");
        sigSvg.classList.remove("hidden");
      }

      // Apply Contact Details to Modal
      const waLink = document.getElementById("contactWaLink");
      const waDisp = document.getElementById("contactWaDisplay");
      const emLink = document.getElementById("contactEmailLink");
      const emDisp = document.getElementById("contactEmailDisplay");
      const beLink = document.getElementById("contactBeLink");
      const beTitle = document.getElementById("contactBeTitle");
      const beDisp = document.getElementById("contactBeDisplay");

      if (waLink) waLink.href = `https://wa.me/${cmsConfig.waNumber}`;
      if (waDisp) waDisp.textContent = cmsConfig.waDisplay;
      if (emLink) emLink.href = `mailto:${cmsConfig.email}`;
      if (emDisp) emDisp.textContent = cmsConfig.email;
      if (beLink) beLink.href = cmsConfig.behanceUrl;
      if (beTitle) beTitle.textContent = cmsConfig.socialHandle;
      if (beDisp) beDisp.textContent = cmsConfig.behanceUrl.replace(/^https?:\/\/(www\.)?/, "");

      // Admin active indicator dot on header button
      const adminDot = document.getElementById("adminActiveDot");
      if (adminDot) {
        if (isAdminAuthenticated) adminDot.classList.remove("hidden");
        else adminDot.classList.add("hidden");
      }
    }

    function openAdminLoginModal() {
      if (isAdminAuthenticated) {
        switchPage("admin");
        return;
      }
      const modal = document.getElementById("adminLoginModal");
      if (!modal) return;
      modal.classList.remove("hidden");
      requestAnimationFrame(() => modal.classList.remove("opacity-0"));
    }

    function closeAdminLoginModal() {
      const modal = document.getElementById("adminLoginModal");
      if (!modal) return;
      modal.classList.add("opacity-0");
      setTimeout(() => modal.classList.add("hidden"), 250);
    }

    async function applyCmsPresetTheme(primary, bg, muted) {
      cmsConfig.primaryColor = primary;
      cmsConfig.bgColor = bg;
      cmsConfig.mutedColor = muted;
      const pIn = document.getElementById("cmsColorPrimary");
      const bIn = document.getElementById("cmsColorBg");
      const mIn = document.getElementById("cmsColorMuted");
      if (pIn) pIn.value = primary;
      if (bIn) bIn.value = bg;
      if (mIn) mIn.value = muted;
      document.getElementById("cmsColorPrimaryHex").textContent = primary;
      document.getElementById("cmsColorBgHex").textContent = bg;
      document.getElementById("cmsColorMutedHex").textContent = muted;
      applyCmsThemeAndContact();
      if (await saveCmsState()) showCmsToast("Theme colors updated!");
    }

    // ==================== PROJECT IMAGE GALLERY ====================
    let cmsDraftBlocks = [];
    let cmsDraftFreeformGallery = false;
    let cmsDraftGalleryChanged = false;
    let cmsActiveCropUid = "";
    let cmsDraftPdfs = [];
    let cmsProjectPdfUploadActive = false;
    let cmsCoverReadPending = false;
    let cmsCoverReadVersion = 0;
    let cmsProjectOrderSaving = false;

    function getCmsProjectCountry(project) {
      const location = `${project.location || ""} ${project.locationAr || ""}`.toLowerCase();
      if (location.includes("egypt") || location.includes("مصر")) return "Egypt";
      if (location.includes("saudi") || location.includes("السعودية") || location.includes("سعودية")) return "Saudi Arabia";
      if (location.includes("kuwait") || location.includes("الكويت")) return "Kuwait";
      if (location.includes("oman") || location.includes("عمان") || location.includes("عُمان")) return "Oman";
      return "";
    }

    function populateCmsProjectYearOptions(selectedYear = new Date().getFullYear()) {
      const yearSelect = document.getElementById("cmsProjYear");
      if (!yearSelect) return;
      const currentYear = new Date().getFullYear();
      const latestYear = Math.max(currentYear + 5, Number(selectedYear) || currentYear);
      yearSelect.innerHTML = '<option value="">Select year / اختر السنة</option>' + Array.from({ length: latestYear - 2018 + 1 }, (_, index) => {
        const year = 2018 + index;
        return `<option value="${year}">${year}</option>`;
      }).join("");
      yearSelect.value = String(selectedYear);
      if (!yearSelect.value) yearSelect.value = String(currentYear);
    }

    function setCmsProjectTools(selectedTools = []) {
      const normalizedTools = selectedTools.map((tool) => tool.toLowerCase().replace(/^adobe\s+/, "").replace(/\s+3d$/, "").trim());
      document.querySelectorAll('input[name="cmsProjTools"]').forEach((checkbox) => {
        const value = checkbox.value.toLowerCase();
        checkbox.checked = normalizedTools.some((tool) => tool === value || (value === "comfy" && tool.includes("comfy")));
      });
    }

    function getSelectedCmsProjectTools() {
      return Array.from(document.querySelectorAll('input[name="cmsProjTools"]:checked'), (checkbox) => checkbox.value);
    }

    function createDefaultMediaBlock(url = "", captionEn = "", captionAr = "", index = cmsDraftBlocks.length, type = "image") {
      return {
        uid: "blk_" + Math.random().toString(36).slice(2, 9),
        url,
        type,
        aspect: "aspect-[4/3]",
        x: index % 2 === 0 ? 0 : 6,
        y: Math.floor(index / 2) * 6,
        width: 6,
        height: 6,
        fit: "cover",
        cropX: 50,
        cropY: 50,
        cropZoom: 1,
        name: "",
        captionEn,
        captionAr
      };
    }

    function normalizeCmsMediaAspect(aspect) {
      return CMS_MEDIA_ASPECTS.includes(aspect) ? aspect : "aspect-auto";
    }

    function normalizeCmsMediaLayout(block, index = 0) {
      const defaultX = index % 2 === 0 ? 0 : 6;
      const defaultY = Math.floor(index / 2) * 6;
      const width = Math.max(1, Math.min(12, Number(block.width) || 6));
      const height = Math.max(1, Math.min(120, Number(block.height) || 6));
      const x = Math.max(0, Math.min(12 - width, Number.isFinite(Number(block.x)) ? Number(block.x) : defaultX));
      const y = Math.max(0, Math.min(120 - height, Number.isFinite(Number(block.y)) ? Number(block.y) : defaultY));
      return {
        x,
        y,
        width,
        height,
        fit: block.fit === "contain" ? "contain" : (block.fit === "cover" ? "cover" : (block.aspect === "aspect-auto" ? "contain" : "cover")),
        cropX: Math.max(0, Math.min(100, Number.isFinite(Number(block.cropX)) ? Number(block.cropX) : 50)),
        cropY: Math.max(0, Math.min(100, Number.isFinite(Number(block.cropY)) ? Number(block.cropY) : 50)),
        cropZoom: Math.max(1, Math.min(3, Number(block.cropZoom) || 1))
      };
    }

    function getCmsMediaCanvasRows() {
      return Math.max(12, ...cmsDraftBlocks.map((block, index) => {
        const layout = normalizeCmsMediaLayout(block, index);
        return Math.ceil(layout.y + layout.height);
      }));
    }

    function updateCmsMediaCanvasLayout(container) {
      const rows = getCmsMediaCanvasRows();
      container.style.setProperty("--cms-canvas-rows", String(rows));
      container.style.setProperty("--cms-canvas-cell-height", `${100 / rows}%`);
      container.style.aspectRatio = `12 / ${rows}`;
      cmsDraftBlocks.forEach((block, index) => {
        const tile = container.querySelector(`[data-block-uid="${CSS.escape(block.uid)}"]`);
        if (!tile) return;
        const layout = normalizeCmsMediaLayout(block, index);
        tile.style.left = `${(layout.x / 12) * 100}%`;
        tile.style.top = `${(layout.y / rows) * 100}%`;
        tile.style.width = `${(layout.width / 12) * 100}%`;
        tile.style.height = `${(layout.height / rows) * 100}%`;
        tile.style.zIndex = String(index + 1);
        tile.classList.toggle("is-cropping", cmsActiveCropUid === block.uid);
        const image = tile.querySelector("img");
        if (image) {
          image.style.objectFit = layout.fit;
          image.style.objectPosition = `${layout.cropX}% ${layout.cropY}%`;
          image.style.transform = `scale(${layout.cropZoom})`;
        }
      });
    }

    function renderCmsMediaBlocksEditor() {
      const container = document.getElementById("cmsMediaBlocksContainer");
      if (!container) return;
      const isAr = currentLang === "ar";
      updateCmsMediaEditorDescription();
      const floatingImport = document.getElementById("cmsMediaImportButton");
      const legacyImport = document.getElementById("cmsLegacyImagesImport");
      const alignToolbar = document.getElementById("cmsMediaAlignToolbar");
      const layoutOptions = document.getElementById("cmsMediaLayoutOptions");
      const isEditingProject = Boolean(document.getElementById("cmsEditProjectId")?.value);
      if (layoutOptions) {
        layoutOptions.classList.toggle("hidden", isEditingProject);
        layoutOptions.querySelectorAll("[data-cms-media-layout]").forEach((button) => {
          const isActive = button.dataset.cmsMediaLayout === (cmsDraftFreeformGallery ? "freeform" : "grid");
          button.classList.toggle("active", isActive);
          button.setAttribute("aria-pressed", String(isActive));
        });
      }
      if (floatingImport) floatingImport.classList.toggle("hidden", !cmsDraftFreeformGallery);
      if (legacyImport) legacyImport.classList.toggle("hidden", cmsDraftFreeformGallery);
      if (alignToolbar) alignToolbar.classList.toggle("hidden", !cmsDraftFreeformGallery || cmsDraftBlocks.length < 2);
      container.classList.toggle("is-freeform", cmsDraftFreeformGallery);
      container.classList.toggle("is-legacy", !cmsDraftFreeformGallery);

      if (!cmsDraftFreeformGallery) {
        container.className = isEditingProject
          ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 items-start gap-4"
          : "grid grid-cols-3 items-start gap-4 is-new-grid";
        container.style.removeProperty("aspect-ratio");
        container.style.removeProperty("--cms-canvas-rows");
        if (cmsDraftBlocks.length === 0) {
          container.innerHTML = `
            <div class="col-span-full rounded-2xl border border-dashed border-black/15 bg-white/40 p-6 text-center">
              <p class="text-xs font-semibold text-obsidian">${isAr ? "لم تتم إضافة وسائط للمشروع بعد." : "No project media selected."}</p>
            </div>
          `;
          return;
        }
        container.innerHTML = cmsDraftBlocks.map((block, index) => {
          const aspect = normalizeCmsMediaAspect(block.aspect);
          const imageClass = aspect === "aspect-auto" ? "w-full h-auto object-contain" : "w-full h-full object-cover";
          const options = CMS_MEDIA_ASPECTS.map((value) => {
            const labels = {
              "aspect-auto": isAr ? "الأبعاد الأصلية" : "Original proportions",
              "aspect-[4/3]": "4:3",
              "aspect-[9/16]": isAr ? "ستوري 9:16" : "Story 9:16",
              "aspect-video": "16:9",
              "aspect-square": isAr ? "مربع 1:1" : "Square 1:1",
              "aspect-[3/4]": isAr ? "طولي 3:4" : "Portrait 3:4",
              "aspect-[21/9]": "21:9"
            };
            return `<option value="${value}" ${aspect === value ? "selected" : ""}>${labels[value]}</option>`;
          }).join("");
          return `
            <article class="cms-media-block min-w-0 rounded-2xl border border-white bg-white/80 p-3.5 shadow-sm" data-block-uid="${escapeCmsHtml(block.uid)}">
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full bg-obsidian px-2.5 py-0.5 text-[10px] font-bold text-white">${isAr ? "صورة" : "Image"} #${index + 1}</span>
                <div class="flex items-center gap-1">
                  <button type="button" data-legacy-media-action="up" data-media-index="${index}" ${index === 0 ? "disabled" : ""} class="rounded-lg bg-black/5 px-2 py-1 text-[10px] font-bold text-obsidian disabled:opacity-30" aria-label="${isAr ? "تحريك الصورة لأعلى" : "Move image up"}">↑</button>
                  <button type="button" data-legacy-media-action="down" data-media-index="${index}" ${index === cmsDraftBlocks.length - 1 ? "disabled" : ""} class="rounded-lg bg-black/5 px-2 py-1 text-[10px] font-bold text-obsidian disabled:opacity-30" aria-label="${isAr ? "تحريك الصورة لأسفل" : "Move image down"}">↓</button>
                  <button type="button" data-legacy-media-action="remove" data-media-index="${index}" class="rounded-lg bg-red-500/10 px-2.5 py-1 text-[10px] font-bold text-red-700">${isAr ? "حذف" : "Remove"}</button>
                </div>
              </div>
              ${block.url
                ? `<div class="mt-3 overflow-hidden rounded-xl border border-black/10 bg-black/5 ${aspect}" data-legacy-preview><img src="${escapeCmsHtml(__O(block.url))}" alt="${isAr ? "صورة المشروع" : "Project image"} ${index + 1}" loading="lazy" decoding="async" class="${imageClass}" /></div>`
                : `<div class="mt-3 flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-black/10 bg-black/5 p-6"><span data-image-read-progress-text class="text-xs font-semibold text-slateText">${isAr ? "جارٍ قراءة الصورة" : "Reading image"}… ${Math.round(block.readProgress || 0)}%</span><div class="h-2 w-full max-w-md overflow-hidden rounded-full bg-black/10" role="progressbar" aria-valuenow="${Math.round(block.readProgress || 0)}" aria-valuemin="0" aria-valuemax="100"><div data-image-read-progress-bar class="h-full rounded-full bg-obsidian transition-[width] duration-150" style="width:${Math.round(block.readProgress || 0)}%"></div></div></div>`}
              <label class="mt-3 block text-[10px] font-semibold text-obsidian">${isAr ? "نسبة عرض الصورة" : "Image aspect ratio"}
                <select data-legacy-media-aspect="${index}" class="mt-1 w-full rounded-lg px-2.5 py-2 text-[11px]">${options}</select>
              </label>
            </article>
          `;
        }).join("");
        container.querySelectorAll("[data-legacy-media-aspect]").forEach((select) => {
          select.addEventListener("change", () => {
            const index = Number(select.dataset.legacyMediaAspect);
            const block = cmsDraftBlocks[index];
            if (!block) return;
            block.aspect = normalizeCmsMediaAspect(select.value);
            cmsDraftGalleryChanged = true;
            renderCmsMediaBlocksEditor();
          });
        });
        container.querySelectorAll("[data-legacy-media-action]").forEach((button) => {
          button.addEventListener("click", () => {
            const index = Number(button.dataset.mediaIndex);
            const action = button.dataset.legacyMediaAction;
            if (action === "remove") removeCmsMediaBlock(index);
            else moveCmsMediaBlock(index, action === "up" ? -1 : 1);
          });
        });
        return;
      }

      container.className = "cms-layout-canvas";
      if (cmsDraftBlocks.length === 0) {
        container.innerHTML = `
        <div class="cms-layout-empty rounded-2xl border border-dashed border-black/15 bg-white/40 p-6 text-center">
            <p class="text-xs font-semibold text-obsidian">${isAr ? "لم تتم إضافة وسائط للمشروع بعد." : "No project media selected."}</p>
          <p class="text-[11px] text-slateText mt-1">${isAr ? "أضف صورًا ثم اسحبها إلى مواضعها، واستخدم مقبض الزاوية لتغيير حجمها." : "Add images, drag them into place, and use the corner handle to resize them."}</p>
          </div>
        `;
        return;
      }

      const canvasRows = getCmsMediaCanvasRows();
      container.innerHTML = cmsDraftBlocks.map((blk, idx) => {
        const layout = normalizeCmsMediaLayout(blk, idx);
        const cropping = cmsActiveCropUid === blk.uid;
        const type = blk.type || "image";
        const previewUrl = blk.previewUrl || blk.url;
        const mediaPreview = type === "video"
          ? (previewUrl
            ? `<video src="${escapeCmsHtml(previewUrl)}" class="cms-layout-video" preload="metadata" muted playsinline controls data-media-control aria-label="${escapeCmsHtml(blk.name || (isAr ? "معاينة فيديو" : "Video preview"))}"></video>`
            : `<div class="cms-layout-file-placeholder"><span>▶</span><strong>${escapeCmsHtml(blk.name || "Video")}</strong><small>${isAr ? "فيديو" : "Video"}</small></div>`)
          : type === "pdf"
            ? `<div class="cms-layout-file-placeholder"><span>PDF</span><strong>${escapeCmsHtml(blk.name || (isAr ? "ملف PDF" : "PDF document"))}</strong><small>${isAr ? "ملف مستند" : "Document"}</small></div>`
            : (blk.url
              ? `<img src="${escapeCmsHtml(__O(blk.url))}" alt="${isAr ? "صورة المشروع" : "Project image"} ${idx + 1}" loading="lazy" decoding="async" style="object-fit:${layout.fit};object-position:${layout.cropX}% ${layout.cropY}%;transform:scale(${layout.cropZoom})" />`
              : `<div class="cms-layout-reading"><span data-image-read-progress-text>${isAr ? "جارٍ قراءة الصورة" : "Reading image"}… ${Math.round(blk.readProgress || 0)}%</span><div class="cms-layout-progress" role="progressbar" aria-valuenow="${Math.round(blk.readProgress || 0)}" aria-valuemin="0" aria-valuemax="100"><span data-image-read-progress-bar style="width:${Math.round(blk.readProgress || 0)}%"></span></div></div>`);
        return `
        <article class="cms-layout-tile${cropping ? " is-cropping" : ""}" data-media-block data-block-uid="${escapeCmsHtml(blk.uid)}" tabindex="0" aria-label="${type === "pdf" ? "PDF" : type === "video" ? "Video" : (isAr ? "صورة" : "Image")} ${idx + 1}. ${isAr ? "اسحب للتحريك، Alt مع الأسهم لضبط القص، وShift مع الأسهم لتغيير الحجم." : "Drag to move; Alt with arrows to adjust crop, Shift with arrows to resize."}" style="left:${(layout.x / 12) * 100}%;top:${(layout.y / canvasRows) * 100}%;width:${(layout.width / 12) * 100}%;height:${(layout.height / canvasRows) * 100}%;z-index:${idx + 1}">
          ${mediaPreview}
          <span class="cms-layout-number">${idx + 1}${type === "pdf" ? " · PDF" : type === "video" ? " · VIDEO" : ""}</span>
          <button type="button" data-media-remove="${idx}" aria-label="${isAr ? "حذف الصورة" : "Remove image"} ${idx + 1}" class="cms-layout-remove" data-media-control>×</button>
          <button type="button" data-media-layer="front" data-media-index="${idx}" aria-label="${isAr ? "إحضار الصورة للأمام" : "Bring image forward"}" class="cms-layout-layer cms-layout-layer-front" data-media-control>↑</button>
          <button type="button" data-media-layer="back" data-media-index="${idx}" aria-label="${isAr ? "إرسال الصورة للخلف" : "Send image backward"}" class="cms-layout-layer cms-layout-layer-back" data-media-control>↓</button>
          ${type === "image" ? `<button type="button" data-media-crop="${idx}" aria-pressed="${cropping}" class="cms-layout-crop-toggle" data-media-control>${cropping ? (isAr ? "تم" : "Done") : (isAr ? "قص" : "Crop")}</button>` : ""}
          ${type === "image" && cropping ? `<label class="cms-layout-crop-controls" data-media-control><span>${isAr ? "تكبير" : "Zoom"}</span><input type="range" min="1" max="3" step="0.05" value="${layout.cropZoom}" data-media-crop-zoom="${idx}" aria-label="${isAr ? "تكبير القص" : "Crop zoom"}" /><span>${layout.cropZoom.toFixed(1)}×</span></label>` : ""}
          ${type === "image" ? `<label class="cms-layout-fit">
            <span>${isAr ? "طريقة العرض" : "Display"}</span>
            <select data-media-fit="${idx}" aria-label="${isAr ? "طريقة عرض الصورة" : "Image display mode"}" data-media-control>
              <option value="cover" ${layout.fit === "cover" ? "selected" : ""}>${isAr ? "ملء مع قص" : "Fill / crop"}</option>
              <option value="contain" ${layout.fit === "contain" ? "selected" : ""}>${isAr ? "الصورة كاملة" : "Show full image"}</option>
            </select>
          </label>` : ""}
          <span data-media-resize aria-hidden="true" class="cms-layout-resize" data-media-control></span>
        </article>
      `;
      }).join("");

      updateCmsMediaCanvasLayout(container);
      container.querySelectorAll("[data-media-fit]").forEach((select) => {
        select.addEventListener("change", () => {
          const index = Number(select.dataset.mediaFit);
          const block = cmsDraftBlocks[index];
          if (!block) return;
          block.fit = select.value === "contain" ? "contain" : "cover";
          if (block.fit === "contain" && cmsActiveCropUid === block.uid) cmsActiveCropUid = "";
          cmsDraftGalleryChanged = true;
          renderCmsMediaBlocksEditor();
        });
      });
      container.querySelectorAll("[data-media-remove]").forEach((button) => {
        button.addEventListener("click", () => {
          removeCmsMediaBlock(Number(button.dataset.mediaRemove));
        });
      });
      container.querySelectorAll("[data-media-layer]").forEach((button) => {
        button.addEventListener("click", () => {
          moveCmsMediaLayer(Number(button.dataset.mediaIndex), button.dataset.mediaLayer === "front" ? 1 : -1);
        });
      });
      container.querySelectorAll("[data-media-crop]").forEach((button) => {
        button.addEventListener("click", () => {
          const block = cmsDraftBlocks[Number(button.dataset.mediaCrop)];
          if (!block) return;
          cmsActiveCropUid = cmsActiveCropUid === block.uid ? "" : block.uid;
          if (cmsActiveCropUid) block.fit = "cover";
          cmsDraftGalleryChanged = true;
          renderCmsMediaBlocksEditor();
          container.querySelector(`[data-block-uid="${CSS.escape(block.uid)}"] [data-media-crop]`)?.focus();
        });
      });
      container.querySelectorAll("[data-media-crop-zoom]").forEach((input) => {
        input.addEventListener("input", () => {
          const block = cmsDraftBlocks[Number(input.dataset.mediaCropZoom)];
          if (!block) return;
          block.cropZoom = Number(input.value);
          cmsDraftGalleryChanged = true;
          updateCmsMediaCanvasLayout(container);
          const label = input.parentElement?.querySelector("span:last-child");
          if (label) label.textContent = `${block.cropZoom.toFixed(1)}×`;
        });
      });

      container.querySelectorAll("[data-media-block]").forEach((tile) => {
        tile.addEventListener("pointerdown", (event) => {
          if (event.button !== 0 || event.target.closest("[data-media-control]")) return;
          startCmsMediaTransform(event, tile, cmsActiveCropUid === tile.dataset.blockUid ? "crop" : "move");
        });
        tile.addEventListener("keydown", (event) => {
          if (event.target !== tile || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          const index = cmsDraftBlocks.findIndex((item) => item.uid === tile.dataset.blockUid);
          const block = cmsDraftBlocks[index];
          if (!block) return;
          const layout = normalizeCmsMediaLayout(block, index);
          const direction = event.key === "ArrowLeft" ? [-1, 0] : event.key === "ArrowRight" ? [1, 0] : event.key === "ArrowUp" ? [0, -1] : [0, 1];
          if (event.altKey && cmsActiveCropUid === block.uid) {
            block.cropX = Math.max(0, Math.min(100, layout.cropX - direction[0] * 2));
            block.cropY = Math.max(0, Math.min(100, layout.cropY - direction[1] * 2));
          } else if (event.shiftKey) {
            block.width = Math.max(1, Math.min(12 - layout.x, layout.width + direction[0]));
            block.height = Math.max(1, Math.min(120 - layout.y, layout.height + direction[1]));
          } else {
            block.x = Math.max(0, Math.min(12 - layout.width, layout.x + direction[0]));
            block.y = Math.max(0, Math.min(120 - layout.height, layout.y + direction[1]));
          }
          cmsDraftGalleryChanged = true;
          updateCmsMediaCanvasLayout(container);
        });
        tile.querySelector("[data-media-resize]")?.addEventListener("pointerdown", (event) => {
          if (event.button !== 0) return;
          event.stopPropagation();
          startCmsMediaTransform(event, tile, "resize");
        });
      });
    }

    function startCmsMediaTransform(event, tile, mode) {
      const blockIndex = cmsDraftBlocks.findIndex((item) => item.uid === tile.dataset.blockUid);
      const block = cmsDraftBlocks[blockIndex];
      const container = document.getElementById("cmsMediaBlocksContainer");
      if (!block || !container) return;
      const layout = normalizeCmsMediaLayout(block, blockIndex);
      const rows = getCmsMediaCanvasRows();
      const cellWidth = container.clientWidth / 12;
      const cellHeight = container.clientHeight / rows;
      const startX = event.clientX;
      const startY = event.clientY;
      const initialX = layout.x;
      const initialY = layout.y;
      const initialWidth = layout.width;
      const initialHeight = layout.height;
      const tileRect = tile.getBoundingClientRect();
      const initialCropX = layout.cropX;
      const initialCropY = layout.cropY;
      tile.setPointerCapture(event.pointerId);
      tile.classList.add("is-transforming");
      event.preventDefault();

      const applyPointer = (pointerEvent) => {
        if (mode === "crop") {
          block.cropX = Math.max(0, Math.min(100, initialCropX - ((pointerEvent.clientX - startX) / tileRect.width) * 100));
          block.cropY = Math.max(0, Math.min(100, initialCropY - ((pointerEvent.clientY - startY) / tileRect.height) * 100));
        } else {
          const columns = (pointerEvent.clientX - startX) / cellWidth;
          const movedRows = (pointerEvent.clientY - startY) / cellHeight;
          if (mode === "resize") {
            block.width = Math.max(1, Math.min(12 - initialX, initialWidth + columns));
            block.height = Math.max(1, Math.min(120 - initialY, initialHeight + movedRows));
          } else {
            block.x = Math.max(0, Math.min(12 - layout.width, initialX + columns));
            block.y = Math.max(0, Math.min(120 - layout.height, initialY + movedRows));
          }
        }
        cmsDraftGalleryChanged = true;
        updateCmsMediaCanvasLayout(container);
      };
      let frameId = 0;
      let latestPointerEvent = event;
      const finish = () => {
        if (frameId) {
          cancelAnimationFrame(frameId);
          frameId = 0;
          applyPointer(latestPointerEvent);
        }
        tile.removeEventListener("pointermove", move);
        tile.removeEventListener("pointerup", finish);
        tile.removeEventListener("pointercancel", finish);
        tile.classList.remove("is-transforming");
        tile.classList.toggle("is-cropping", mode === "crop");
        renderCmsMediaBlocksEditor();
      };
      const move = (pointerEvent) => {
        latestPointerEvent = pointerEvent;
        if (frameId) return;
        frameId = requestAnimationFrame(() => {
          frameId = 0;
          applyPointer(latestPointerEvent);
        });
      };
      tile.addEventListener("pointermove", move);
      tile.addEventListener("pointerup", finish, { once: true });
      tile.addEventListener("pointercancel", finish, { once: true });
    }

    function bindCmsMediaAlignToolbar() {
      const toolbar = document.getElementById("cmsMediaAlignToolbar");
      if (!toolbar || toolbar.dataset.handlersAttached) return;
      toolbar.addEventListener("click", (event) => {
        const button = event.target instanceof Element ? event.target.closest("[data-media-align]") : null;
        if (button) alignCmsMediaBlocks(button.dataset.mediaAlign);
      });
      toolbar.dataset.handlersAttached = "true";
    }

    function removeCmsMediaBlock(idx) {
      const [block] = cmsDraftBlocks.splice(idx, 1);
      if (block?.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(block.previewUrl);
      cmsDraftGalleryChanged = true;
      renderCmsMediaBlocksEditor();
    }

    function moveCmsMediaBlock(idx, direction) {
      const destination = Math.max(0, Math.min(cmsDraftBlocks.length - 1, idx + direction));
      if (destination === idx) return;
      const [block] = cmsDraftBlocks.splice(idx, 1);
      cmsDraftBlocks.splice(destination, 0, block);
      cmsDraftGalleryChanged = true;
      renderCmsMediaBlocksEditor();
    }

    function moveCmsMediaLayer(index, direction) {
      const destination = Math.max(0, Math.min(cmsDraftBlocks.length - 1, index + direction));
      if (destination === index) return;
      const [block] = cmsDraftBlocks.splice(index, 1);
      cmsDraftBlocks.splice(destination, 0, block);
      cmsDraftGalleryChanged = true;
      renderCmsMediaBlocksEditor();
      document.getElementById("cmsMediaBlocksContainer")
        ?.querySelector(`[data-block-uid="${CSS.escape(block.uid)}"] [data-media-layer]`)?.focus();
    }

    function alignCmsMediaBlocks(alignment) {
      if (!cmsDraftFreeformGallery || cmsDraftBlocks.length < 2) return;
      const layouts = cmsDraftBlocks.map((block, index) => normalizeCmsMediaLayout(block, index));
      const minX = Math.min(...layouts.map((layout) => layout.x));
      const maxRight = Math.max(...layouts.map((layout) => layout.x + layout.width));
      const minY = Math.min(...layouts.map((layout) => layout.y));
      const maxBottom = Math.max(...layouts.map((layout) => layout.y + layout.height));
      const centerX = layouts.reduce((sum, layout) => sum + layout.x + layout.width / 2, 0) / layouts.length;
      const centerY = layouts.reduce((sum, layout) => sum + layout.y + layout.height / 2, 0) / layouts.length;

      cmsDraftBlocks.forEach((block, index) => {
        const layout = layouts[index];
        if (alignment === "left") block.x = Math.min(minX, 12 - layout.width);
        if (alignment === "center-x") block.x = Math.max(0, Math.min(12 - layout.width, centerX - layout.width / 2));
        if (alignment === "right") block.x = Math.max(0, maxRight - layout.width);
        if (alignment === "top") block.y = minY;
        if (alignment === "center-y") block.y = Math.max(0, Math.min(120 - layout.height, centerY - layout.height / 2));
        if (alignment === "bottom") block.y = Math.max(0, maxBottom - layout.height);
      });

      cmsDraftGalleryChanged = true;
      renderCmsMediaBlocksEditor();
      const status = document.getElementById("cmsMediaBlocksStatus");
      if (status) {
        const isAr = currentLang === "ar";
        const labels = {
          top: isAr ? "الحافة العلوية" : "top edges",
          "center-y": isAr ? "خط أفقي" : "horizontal center line",
          bottom: isAr ? "الحافة السفلية" : "bottom edges",
          left: isAr ? "الحافة اليسرى" : "left edges",
          "center-x": isAr ? "خط رأسي" : "vertical center line",
          right: isAr ? "الحافة اليمنى" : "right edges"
        };
        status.textContent = isAr
          ? `تمت محاذاة كل الوسائط عند ${labels[alignment] || ""}.`
          : `All media aligned by ${labels[alignment] || "selected edge"}.`;
      }
    }

    function validateCmsImageFile(file) {
      if (!CMS_ALLOWED_IMAGE_TYPES.has(file.type)) {
        showCmsToast("Choose a JPEG, PNG, WebP, AVIF, GIF, or SVG image.");
        return false;
      }
      if (file.size === 0) {
        showCmsToast("The selected image file is empty.");
        return false;
      }
      if (file.size > 15 * 1024 * 1024) {
        showCmsToast("Images must be 15 MB or smaller.");
        return false;
      }
      return true;
    }

    function validateCmsPdfFile(file) {
      const hasPdfExtension = file.name.toLowerCase().endsWith(".pdf");
      if ((file.type && file.type !== CMS_PROJECT_PDF_TYPE) || (!file.type && !hasPdfExtension)) {
        showCmsToast("Choose a PDF document.");
        return false;
      }
      if (file.size === 0) {
        showCmsToast("The selected PDF file is empty.");
        return false;
      }
      if (file.size > CMS_PROJECT_PDF_MAX_BYTES) {
        showCmsToast("PDF files must be 100 MB or smaller.");
        return false;
      }
      return true;
    }

    function validateCmsCanvasMediaFile(file) {
      if (file.type === CMS_PROJECT_PDF_TYPE) {
        return validateCmsPdfFile(file) ? "pdf" : "";
      }
      if (CMS_PROJECT_VIDEO_TYPES.has(file.type)) {
        if (file.size === 0) {
          showCmsToast("The selected video file is empty.");
          return "";
        }
        if (file.size > CMS_PROJECT_MEDIA_MAX_BYTES) {
          showCmsToast("Videos must be 100 MB or smaller.");
          return "";
        }
        return "video";
      }
      if (file.type.startsWith("image/")) {
        return validateCmsImageFile(file) ? "image" : "";
      }
      showCmsToast("Choose an image, MP4/WebM video, or PDF document.");
      return "";
    }

    function releaseCmsDraftMediaPreviews() {
      cmsDraftBlocks.forEach((block) => {
        if (block.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(block.previewUrl);
      });
    }

    function getCmsCanvasMediaPath(file, type) {
      const extension = type === "pdf" ? "pdf" : file.type === "video/webm" ? "webm" : "mp4";
      const id = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      return `${id}.${extension}`;
    }

    async function compressCmsImageFile(file) {
      if (!file || !file.type || !file.type.startsWith("image/") || file.type === "image/svg+xml") return file;
      if (file.size <= 2 * 1024 * 1024) return file;
      try {
        const imageBitmap = await createImageBitmap(file);
        const maxSide = 1800;
        const scale = Math.min(1, maxSide / Math.max(imageBitmap.width, imageBitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(imageBitmap.width * scale));
        canvas.height = Math.max(1, Math.round(imageBitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return file;
        context.drawImage(imageBitmap, 0, 0, canvas.width, canvas.height);
        const compressedBlob = await new Promise((resolve) => {
          canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", file.size > 6 * 1024 * 1024 ? 0.72 : 0.82);
        });
        imageBitmap.close?.();
        return compressedBlob instanceof Blob ? compressedBlob : file;
      } catch (error) {
        console.warn("Could not compress the project image before publishing.", error);
        return file;
      }
    }

    function readCmsFileAsDataUrl(file, onProgress) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener("progress", (event) => {
          if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
        });
        reader.addEventListener("load", () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("Unable to read the selected file."));
        });
        reader.addEventListener("error", () => reject(reader.error || new Error("Unable to read the selected file.")));
        reader.addEventListener("abort", () => reject(new Error("File reading was cancelled.")));
        reader.readAsDataURL(file);
      });
    }

    function renderCmsProjectPdfs() {
      const container = document.getElementById("cmsProjectPdfList");
      const status = document.getElementById("cmsProjectPdfStatus");
      if (!container || !status) return;
      const fileInput = document.getElementById("cmsProjPdfFile");
      if (fileInput) fileInput.disabled = cmsProjectPdfUploadActive;
      const cancelButton = document.getElementById("cmsCancelEditProjectBtn");
      if (cancelButton) cancelButton.disabled = cmsProjectPdfUploadActive;
      const publishButton = document.getElementById("cmsPublishProjectPdfsBtn");
      if (publishButton) {
        publishButton.classList.toggle("hidden", !document.getElementById("cmsEditProjectId").value);
        publishButton.disabled = cmsProjectPdfUploadActive;
      }
      const isEditingProject = Boolean(document.getElementById("cmsEditProjectId").value);
      status.textContent = cmsDraftPdfs.length
        ? `${cmsDraftPdfs.length} PDF${cmsDraftPdfs.length === 1 ? "" : "s"} selected. ${isEditingProject ? "Save PDF changes to this project, or update the full project below." : "PDFs upload when you publish the project below."}`
        : "No PDFs attached.";
      container.innerHTML = cmsDraftPdfs.map((pdf, index) => {
        const isPending = pdf.file instanceof File;
        const validUrl = typeof pdf.url === "string" && /^https?:\/\//i.test(pdf.url);
        const sizeLabel = pdf.size ? `${(pdf.size / (1024 * 1024)).toFixed(1)} MB` : "PDF";
        return `
          <article class="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-black/5 bg-white/75 p-3">
            <div class="min-w-0">
              <p class="truncate text-[11px] font-semibold text-obsidian" title="${escapeCmsHtml(pdf.name || `Project document ${index + 1}`)}">${escapeCmsHtml(pdf.name || `Project document ${index + 1}`)}</p>
              <p class="mt-1 text-[10px] text-slateText">${isPending ? "Ready to upload" : (pdf.pending ? "Uploaded — publish to attach" : "Published")} · ${sizeLabel}</p>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              ${validUrl ? `<a href="${escapeCmsHtml(pdf.url)}" target="_blank" rel="noopener noreferrer" class="rounded-full bg-black/5 px-2.5 py-1.5 text-[10px] font-semibold text-obsidian hover:bg-black/10">Open</a>` : ""}
              <button type="button" data-pdf-remove="${index}" aria-label="Remove ${escapeCmsHtml(pdf.name || `PDF ${index + 1}`)}" ${cmsProjectPdfUploadActive ? "disabled" : ""} class="rounded-full bg-red-500/10 px-2.5 py-1.5 text-[10px] font-semibold text-red-700 hover:bg-red-500/20 disabled:opacity-40">Remove</button>
            </div>
          </article>
        `;
      }).join("");
      container.querySelectorAll("[data-pdf-remove]").forEach((button) => {
        button.addEventListener("click", () => {
          cmsDraftPdfs.splice(Number(button.dataset.pdfRemove), 1);
          renderCmsProjectPdfs();
        });
      });
    }

    async function publishCmsProjectPdfs() {
      if (cmsProjectPdfUploadActive) return;
      const editId = Number(document.getElementById("cmsEditProjectId").value);
      const projectIndex = portfolioProjects.findIndex((project) => project.id === editId);
      if (!editId || projectIndex === -1) {
        showCmsToast("Publish the project first, then attach PDFs to it.");
        return;
      }
      if (!cmsDraftPdfs.length && !getCmsProjectPdfFiles(portfolioProjects[projectIndex]).length) {
        showCmsToast("Select at least one PDF or keep one attached to this project.");
        return;
      }

      const project = portfolioProjects[projectIndex];
      const previousProject = project;
      const submitButton = document.getElementById("cmsProjectSubmitBtn");
      const submitButtonLabel = submitButton.textContent;
      const publishButton = document.getElementById("cmsPublishProjectPdfsBtn");
      const publishButtonLabel = publishButton.textContent;
      const pendingPdfs = cmsDraftPdfs.filter((pdf) => pdf.file instanceof File);
      const totalPdfBytes = pendingPdfs.reduce((total, pdf) => total + pdf.file.size, 0);
      let completedPdfBytes = 0;
      const savedPdfs = [];

      cmsProjectPdfUploadActive = true;
      submitButton.disabled = true;
      submitButton.textContent = "Saving PDF changes…";
      publishButton.disabled = true;
      publishButton.textContent = "Uploading and saving PDFs…";
      renderCmsProjectPdfs();
      try {
        for (const pdf of cmsDraftPdfs) {
          if (pdf.file instanceof File) {
            const url = await uploadCmsPdfFile(pdf.file, pdf.path, (loaded) => {
              updateCmsProjectUploadProgress({
                loaded: completedPdfBytes + loaded,
                total: totalPdfBytes,
                fileIndex: pendingPdfs.indexOf(pdf) + 1,
                fileCount: pendingPdfs.length
              });
            });
            completedPdfBytes += pdf.file.size;
            savedPdfs.push({ name: pdf.name, url, size: pdf.file.size });
            cmsDraftPdfs[cmsDraftPdfs.indexOf(pdf)] = { ...savedPdfs[savedPdfs.length - 1], pending: true };
            renderCmsProjectPdfs();
          } else if (pdf.url) {
            savedPdfs.push({ name: pdf.name, url: pdf.url, size: Number(pdf.size) || 0 });
          }
        }

        portfolioProjects[projectIndex] = {
          ...project,
          pdfFiles: savedPdfs,
          pdfUrl: savedPdfs[0]?.url || ""
        };
        const saved = await saveCmsState(updateCmsProjectUploadProgress);
        if (!saved) {
          portfolioProjects[projectIndex] = previousProject;
          return;
        }
        cmsDraftPdfs = savedPdfs;
        renderCmsProjectPdfs();
        showCmsToast("PDF files were attached to the published project.");
      } catch (error) {
        console.error("Unable to publish project PDF changes.", error);
        showCmsToast(error.message || "Unable to publish project PDF changes.");
      } finally {
        cmsProjectPdfUploadActive = false;
        submitButton.disabled = false;
        submitButton.textContent = submitButtonLabel;
        publishButton.disabled = false;
        publishButton.textContent = publishButtonLabel;
        renderCmsProjectPdfs();
        resetCmsProjectUploadProgress();
      }
    }

    function getCmsProjectPdfFiles(project) {
      const pdfFiles = Array.isArray(project.pdfFiles)
        ? project.pdfFiles
          .map((pdf) => {
            if (typeof pdf === "string") return { name: "Project PDF", url: pdf, size: 0 };
            if (!pdf || typeof pdf !== "object" || Array.isArray(pdf)) return null;
            return {
              name: typeof pdf.name === "string" && pdf.name ? pdf.name : "Project PDF",
              url: typeof pdf.url === "string" ? pdf.url : (typeof pdf.publicUrl === "string" ? pdf.publicUrl : ""),
              size: Number(pdf.size) || 0
            };
          })
          .filter(Boolean)
        : [];
      if (typeof project.pdfUrl === "string" && project.pdfUrl && !pdfFiles.some((pdf) => pdf.url === project.pdfUrl)) {
        pdfFiles.unshift({ name: "Project PDF", url: project.pdfUrl, size: 0 });
      }
      return pdfFiles.filter((pdf) => {
        if (/^https?:\/\//i.test(pdf.url)) return true;
        if (pdf.url) console.error("Ignoring a project PDF URL that does not use HTTP or HTTPS.");
        return false;
      });
    }

    function setPageMetadata(title, description) {
      document.title = title;
      const metadata = {
        description: description,
        "og:title": title,
        "og:description": description,
        "twitter:title": title,
        "twitter:description": description
      };
      Object.entries(metadata).forEach(([key, content]) => {
        const selector = key.startsWith("og:")
          ? `meta[property="${key}"]`
          : `meta[name="${key}"]`;
        const element = document.querySelector(selector);
        if (element) element.content = content;
      });
    }

    function updatePageMetadata(pageName, project = null) {
      const isAr = currentLang === "ar";
      if (project) {
        const title = isAr ? (project.titleAr || project.titleEn) : (project.titleEn || project.titleAr);
        const description = isAr
          ? (project.descriptionAr || project.descriptionEn || "")
          : (project.descriptionEn || project.descriptionAr || "");
        setPageMetadata(`${title} | Mostafa Khaled`, description);
        return;
      }

      const pageLabels = isAr
        ? { home: "الأعمال", resume: "السيرة الذاتية", partners: "الشركاء", blog: "المدونة", about: "من أنا" }
        : { home: "Portfolio", resume: "Resume", partners: "Partners", blog: "Blog", about: "About" };
      const pageDescriptions = isAr
        ? {
            home: "مصطفى خالد، مصمم جرافيك متخصص في الهويات البصرية وتصميم المنتجات ثلاثية الأبعاد وCGI.",
            resume: "السيرة الذاتية لمصطفى خالد وخبراته في التصميم والهوية البصرية و3D.",
            partners: "علامات تجارية وشركات تعاون معها مصطفى خالد في التصميم.",
            blog: "مدونة بيج إستوديو: كاروسيلات تعليمية في أساسيات التصميم والحضارتين الإسلامية والأفريقية.",
            about: "تعرف على مصطفى خالد وتخصصه في الهوية البصرية وتصميم 3D."
          }
        : {
            home: "Mostafa Khaled is a graphic designer specializing in brand identity, 3D product visualization, and CGI.",
            resume: "Experience and skills of Mostafa Khaled in graphic design, brand identity, and 3D.",
            partners: "Brands and businesses that have worked with Mostafa Khaled.",
            blog: "The Beige Studio blog: educational carousels on design basics, Islamic and African visual civilization.",
            about: "Learn about Mostafa Khaled and his work in brand identity and 3D design."
          };
      const pageTitle = pageName === "home"
        ? (isAr ? "مصطفى خالد — تصميم وهوية" : "Mostafa Khaled — Brand & 3D")
        : `${pageLabels[pageName] || pageLabels.home} | Mostafa Khaled`;
      setPageMetadata(pageTitle, pageDescriptions[pageName] || pageDescriptions.home);
    }

    function updateCmsCoverReadProgress(percent, label = "Reading cover image…") {
      const wrapper = document.getElementById("cmsProjCoverReadProgress");
      const text = document.getElementById("cmsProjCoverReadProgressText");
      const percentLabel = document.getElementById("cmsProjCoverReadProgressPercent");
      const bar = document.getElementById("cmsProjCoverReadProgressBar");
      if (!wrapper || !text || !percentLabel || !bar) return;
      wrapper.classList.remove("hidden");
      text.textContent = label;
      percentLabel.textContent = `${percent}%`;
      bar.style.width = `${percent}%`;
      wrapper.querySelector('[role="progressbar"]')?.setAttribute("aria-valuenow", String(percent));
    }

    function updateCmsMediaBlockReadProgress(uid, percent) {
      const container = document.getElementById("cmsMediaBlocksContainer");
      const card = Array.from(container?.children || []).find((item) => item.dataset.blockUid === uid);
      if (!card) return;
      const text = card.querySelector("[data-image-read-progress-text]");
      const bar = card.querySelector("[data-image-read-progress-bar]");
      const progress = card.querySelector('[role="progressbar"]');
      if (text) text.textContent = `Reading image… ${percent}%`;
      if (bar) bar.style.width = `${percent}%`;
      if (progress) progress.setAttribute("aria-valuenow", String(percent));
    }

    function setCmsProjectCoverImage(imageUrl) {
      document.getElementById("cmsProjImgUrl").value = imageUrl || "";
      const image = document.getElementById("cmsProjCoverPreviewImage");
      if (imageUrl) {
        image.src = __O(imageUrl);
      } else {
        image.removeAttribute("src");
      }
      updateCmsCoverPreviewCard();
    }

    function updateCmsCoverPreviewCard() {
      const isAr = currentLang === "ar";
      const image = document.getElementById("cmsProjCoverPreviewImage");
      const placeholder = document.getElementById("cmsProjCoverPreviewPlaceholder");
      const preview = document.getElementById("cmsProjCoverPreview");
      const countrySelect = document.getElementById("cmsProjCountry");
      const title = document.getElementById("cmsProjCoverPreviewTitle");
      const details = document.getElementById("cmsProjCoverPreviewDetails");
      const countryBadge = document.getElementById("cmsProjCoverPreviewCountry");
      const previewLabel = document.getElementById("cmsProjCoverPreviewLabel");
      const aspectSelect = document.getElementById("cmsProjCoverAspect");
      if (!image || !placeholder || !preview || !countrySelect || !title || !details || !countryBadge || !previewLabel || !aspectSelect) return;

      const imageUrl = document.getElementById("cmsProjImgUrl").value;
      const country = CMS_PROJECT_COUNTRIES.find((item) => item.value === countrySelect.value);
      const projectTitle = isAr
        ? (document.getElementById("cmsProjTitleAr").value.trim() || document.getElementById("cmsProjTitleEn").value.trim())
        : document.getElementById("cmsProjTitleEn").value.trim();
      const projectDetails = document.getElementById("cmsProjDeliverables").value.trim();
      const aspectRatios = {
        "aspect-[4/3]": "4 / 3",
        "aspect-[9/16]": "9 / 16",
        "aspect-video": "16 / 9",
        "aspect-square": "1 / 1",
        "aspect-[3/4]": "3 / 4",
        "aspect-[21/9]": "21 / 9"
      };

      image.classList.toggle("hidden", !imageUrl);
      placeholder.classList.toggle("hidden", Boolean(imageUrl));
      placeholder.textContent = isAr ? "اختر صورة الغلاف لمعاينة بطاقة المشروع." : "Select a cover image to preview the project card.";
      preview.style.aspectRatio = aspectRatios[aspectSelect.value] || "3 / 4";
      countryBadge.textContent = country ? (isAr ? country.arabic : country.value) : (isAr ? "الدولة" : "Country");
      title.textContent = projectTitle || (isAr ? "اسم المشروع" : "Project title");
      details.textContent = projectDetails || (isAr ? "تفاصيل المشروع" : "Project details will appear here");
      previewLabel.textContent = isAr ? "معاينة غلاف المشروع" : "Project cover preview";
    }

    function updateCmsProjectUploadProgress(progress) {
      const wrapper = document.getElementById("cmsProjectUploadProgress");
      const text = document.getElementById("cmsProjectUploadProgressText");
      const percentLabel = document.getElementById("cmsProjectUploadProgressPercent");
      const bar = document.getElementById("cmsProjectUploadProgressBar");
      if (!wrapper || !text || !percentLabel || !bar || !progress?.total) return;
      const percent = Math.min(100, Math.round((progress.loaded / progress.total) * 100));
      wrapper.classList.remove("hidden");
      text.textContent = progress.saving
        ? "Saving project details…"
        : `Uploading file ${progress.fileIndex} of ${progress.fileCount}…`;
      percentLabel.textContent = `${percent}%`;
      bar.style.width = `${percent}%`;
      wrapper.querySelector('[role="progressbar"]')?.setAttribute("aria-valuenow", String(percent));
    }

    function resetCmsProjectUploadProgress() {
      const wrapper = document.getElementById("cmsProjectUploadProgress");
      if (!wrapper) return;
      wrapper.classList.add("hidden");
      const text = document.getElementById("cmsProjectUploadProgressText");
      const percentLabel = document.getElementById("cmsProjectUploadProgressPercent");
      const bar = document.getElementById("cmsProjectUploadProgressBar");
      if (text) text.textContent = "Uploading project files…";
      if (percentLabel) percentLabel.textContent = "0%";
      if (bar) bar.style.width = "0%";
      wrapper.querySelector('[role="progressbar"]')?.setAttribute("aria-valuenow", "0");
    }

    function editCmsProject(id) {
      const proj = portfolioProjects.find((p) => p.id === id);
      if (!proj) return;
      releaseCmsDraftMediaPreviews();
      setCmsProjectPublishStatus("");
      cmsCoverReadVersion += 1;
      cmsCoverReadPending = false;
      document.getElementById("cmsProjImgFile").value = "";
      document.getElementById("cmsProjPdfFile").value = "";
      document.getElementById("cmsProjCoverReadProgress").classList.add("hidden");
      document.getElementById("cmsEditProjectId").value = proj.id;
      document.getElementById("cmsProjectFormHeading").textContent = `Edit Project #0${proj.id} — ${proj.titleEn}`;
      document.getElementById("cmsProjectSubmitBtn").textContent = "Update Published Project";
      document.getElementById("cmsCancelEditProjectBtn").classList.remove("hidden");

      document.getElementById("cmsProjTitleEn").value = proj.titleEn || "";
      document.getElementById("cmsProjTitleAr").value = proj.titleAr || proj.titleEn || "";
      document.getElementById("cmsProjCountry").value = getCmsProjectCountry(proj);
      populateCmsProjectYearOptions(Number(proj.year) || new Date().getFullYear());
      setCmsProjectCoverImage(proj.imageUrl || "");
      document.getElementById("cmsProjCoverAspect").value = proj.coverAspect || "aspect-[3/4]";
      setCmsProjectTools(proj.tools || []);
      document.getElementById("cmsProjClientEn").value = proj.client || "";
      document.getElementById("cmsProjClientAr").value = proj.clientAr || "";
      document.getElementById("cmsProjCategoryEn").value = proj.categoryEn || "";
      document.getElementById("cmsProjCategoryAr").value = proj.categoryAr || "";
      document.getElementById("cmsProjRoleEn").value = proj.roleEn || "";
      document.getElementById("cmsProjRoleAr").value = proj.roleAr || "";
      document.getElementById("cmsProjSummaryEn").value = proj.descriptionEn || proj.descriptionAr || "";
      document.getElementById("cmsProjSummaryAr").value = proj.descriptionAr || "";
      document.getElementById("cmsProjDeliverables").value = proj.deliverablesEn || proj.deliverablesAr || "";
      document.getElementById("cmsProjDeliverablesAr").value = proj.deliverablesAr || "";
      document.getElementById("cmsProjDescEn").value = proj.challengeEn || proj.descriptionEn || proj.descriptionAr || "";
      document.getElementById("cmsProjDescAr").value = proj.challengeAr || "";
      document.getElementById("cmsProjSolutionEn").value = proj.solutionEn || "";
      document.getElementById("cmsProjSolutionAr").value = proj.solutionAr || "";
      document.getElementById("cmsProjOutcomeEn").value = proj.outcomeEn || "";
      document.getElementById("cmsProjOutcomeAr").value = proj.outcomeAr || "";
      cmsDraftPdfs = getCmsProjectPdfFiles(proj);
      renderCmsProjectPdfs();
      updateCmsCoverPreviewCard();
      cmsDraftFreeformGallery = proj.galleryLayout === "freeform" || (proj.galleryLayout == null && proj.freeformGallery === true);
      cmsDraftGalleryChanged = false;
      cmsActiveCropUid = "";

      if (Array.isArray(proj.mediaBlocks) && proj.mediaBlocks.length > 0) {
        cmsDraftBlocks = proj.mediaBlocks.map((b, index) => ({
          uid: b.uid || `blk_${Math.random().toString(36).slice(2, 9)}`,
          url: b.url || "",
          aspect: normalizeCmsMediaAspect(b.aspect),
          ...(cmsDraftFreeformGallery ? normalizeCmsMediaLayout(b, index) : {}),
          captionEn: b.captionEn || "",
          captionAr: b.captionAr || ""
        }));
      } else {
        cmsDraftBlocks = (proj.gallery || []).map((url, index) => ({
          uid: `blk_${Math.random().toString(36).slice(2, 9)}`,
          url,
          aspect: "aspect-[3/4]",
          ...(cmsDraftFreeformGallery ? normalizeCmsMediaLayout({}, index) : {}),
          captionEn: "",
          captionAr: ""
        }));
      }
      updateCmsMediaEditorDescription();
      renderCmsMediaBlocksEditor();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function resetCmsProjectForm() {
      setCmsProjectPublishStatus("");
      document.getElementById("cmsProjectForm").reset();
      document.getElementById("cmsProjectNarrative").value = "";
      document.getElementById("cmsProjectAiConsent").checked = false;
      document.getElementById("cmsProjectAiStatus").textContent = "راجع كل الحقول وتأكد من المعلومات قبل النشر.";
      document.getElementById("cmsEditProjectId").value = "";
      document.getElementById("cmsProjectFormHeading").textContent = "Publish New Precision Project";
      document.getElementById("cmsProjectSubmitBtn").textContent = "Publish Complete Project to Platform";
      document.getElementById("cmsCancelEditProjectBtn").classList.add("hidden");
      cmsDraftFreeformGallery = false;
      cmsDraftGalleryChanged = false;
      cmsActiveCropUid = "";
      updateCmsMediaEditorDescription();
      document.getElementById("cmsProjCountry").value = "";
      populateCmsProjectYearOptions();
      cmsCoverReadVersion += 1;
      cmsCoverReadPending = false;
      setCmsProjectCoverImage("");
      document.getElementById("cmsProjCoverReadProgress").classList.add("hidden");
      document.getElementById("cmsProjImgFile").value = "";
      document.getElementById("cmsBatchImagesInput").value = "";
      document.getElementById("cmsProjPdfFile").value = "";
      cmsDraftPdfs = [];
      renderCmsProjectPdfs();
      resetCmsProjectUploadProgress();
      releaseCmsDraftMediaPreviews();
      cmsDraftBlocks = [];
      renderCmsMediaBlocksEditor();
    }

    function updateCmsMediaEditorDescription() {
      const description = document.getElementById("cmsMediaEditorDescription");
      if (!description) return;
      const isAr = currentLang === "ar";
      const isEditingProject = Boolean(document.getElementById("cmsEditProjectId")?.value);
      const importLabel = document.getElementById("cmsMediaImportButtonLabel");
      const importButton = document.getElementById("cmsMediaImportButton");
      const alignLabel = document.getElementById("cmsMediaAlignLabel");
      const alignToolbar = document.getElementById("cmsMediaAlignToolbar");
      if (importLabel) importLabel.textContent = isAr ? "استيراد ملفات" : "Import media";
      if (importButton) importButton.setAttribute("aria-label", isAr ? "استيراد وسائط المشروع" : "Import project media");
      if (alignLabel) alignLabel.textContent = isAr ? "محاذاة" : "Align";
      if (alignToolbar) {
        alignToolbar.setAttribute("aria-label", isAr ? "محاذاة وسائط المشروع" : "Align project media");
        const labels = isAr
          ? { top: "أعلى", "center-y": "خط أفقي", bottom: "أسفل", left: "يسار", "center-x": "خط رأسي", right: "يمين" }
          : { top: "Top", "center-y": "Center Y", bottom: "Bottom", left: "Left", "center-x": "Center X", right: "Right" };
        const titles = isAr
          ? { top: "محاذاة الحواف العلوية", "center-y": "محاذاة على خط أفقي", bottom: "محاذاة الحواف السفلية", left: "محاذاة الحواف اليسرى", "center-x": "محاذاة على خط رأسي", right: "محاذاة الحواف اليمنى" }
          : { top: "Align top edges", "center-y": "Align on one horizontal line", bottom: "Align bottom edges", left: "Align left edges", "center-x": "Align on one vertical line", right: "Align right edges" };
        alignToolbar.querySelectorAll("[data-media-align]").forEach((button) => {
          const value = button.dataset.mediaAlign;
          button.textContent = labels[value] || value;
          button.title = titles[value] || value;
          button.setAttribute("aria-label", titles[value] || value);
        });
      }
      description.textContent = cmsDraftFreeformGallery
        ? (isAr
          ? "رتّب الصور والفيديو وملفات PDF بحرية. اسحب للتحريك أو القص، غيّر الحجم والطبقات، واستورد من الزر العائم."
          : "Arrange images, video, and PDFs freely. Drag to move or crop, resize and layer items, and import from the floating button.")
        : isEditingProject
          ? (isAr
            ? "يحتفظ المشروع المنشور بتخطيطه ونسب صوره الحالية."
            : "This published project keeps its current layout and image proportions.")
          : (isAr
            ? "شبكة من 3 أعمدة. اختر نسبة 4:3 أو ستوري 9:16 لكل تصميم، أو الأبعاد الأصلية."
            : "A three-column grid. Choose 4:3, Story 9:16, or original proportions for each design.");
    }

    async function deleteCmsProject(id) {
      if (portfolioProjects.length <= 1) {
        showCmsToast("At least 1 project must remain published.");
        return;
      }
      const previousProjects = portfolioProjects;
      portfolioProjects = portfolioProjects.filter((p) => p.id !== id);
      const saved = await saveCmsState();
      if (!saved) {
        portfolioProjects = previousProjects;
        return;
      }
      buildCarouselCards();
      renderAdminDashboard();
      showCmsToast("Project deleted from platform.");
    }

    async function moveCmsProjectToIndex(projectId, newIndex) {
      if (cmsProjectOrderSaving) return;
      const currentIndex = portfolioProjects.findIndex((project) => project.id === projectId);
      if (currentIndex === -1) return;
      const destinationIndex = Math.max(0, Math.min(newIndex, portfolioProjects.length - 1));
      if (currentIndex === destinationIndex) return;

      const previousProjects = [...portfolioProjects];
      const [project] = portfolioProjects.splice(currentIndex, 1);
      portfolioProjects.splice(destinationIndex, 0, project);
      cmsProjectOrderSaving = true;
      document.querySelectorAll("#cmsProjectsList button").forEach((button) => {
        button.disabled = true;
      });
      document.querySelectorAll("#cmsProjectsList [data-project-order-row]").forEach((row) => {
        row.setAttribute("draggable", "false");
      });
      try {
        if (!await saveCmsState()) {
          portfolioProjects = previousProjects;
          return;
        }
        targetIndex = 0;
        virtualIndex = 0;
        buildCarouselCards();
        showCmsToast("Project order saved.");
      } catch (error) {
        portfolioProjects = previousProjects;
        console.error("Unable to save the project order.", error);
        showCmsToast(`Project order could not be saved: ${error.message || "Supabase request failed."}`);
      } finally {
        cmsProjectOrderSaving = false;
        renderAdminDashboard();
      }
    }

    function filterCmsProjectList() {
      const searchInput = document.getElementById("cmsProjectSearch");
      const rows = document.querySelectorAll("#cmsProjectsList [data-project-order-row]");
      if (!searchInput) return;
      const query = searchInput.value.trim().toLocaleLowerCase();
      let visibleCount = 0;

      rows.forEach((row) => {
        const project = portfolioProjects.find((item) => item.id === Number(row.dataset.projectOrderRow));
        if (!project) return;
        const searchableText = [
          project.titleEn,
          project.titleAr,
          project.client,
          project.year,
          project.location,
          project.locationAr,
          project.categoryEn,
          project.categoryAr,
          project.deliverablesEn,
          project.deliverablesAr,
          ...(Array.isArray(project.tools) ? project.tools : [])
        ].filter(Boolean).join(" ").toLocaleLowerCase();
        const matches = !query || searchableText.includes(query);
        row.classList.toggle("hidden", !matches);
        if (matches) visibleCount += 1;
      });

      const count = document.getElementById("cmsProjectSearchCount");
      if (count) count.textContent = `Showing ${visibleCount} of ${portfolioProjects.length} projects`;
    }

    function renderAdminDashboard() {
      renderCmsMediaBlocksEditor();

      // Populate Content Form
      document.getElementById("cmsStudioTagEn").value = cmsConfig.studioTagEn;
      document.getElementById("cmsStudioTagAr").value = cmsConfig.studioTagAr;
      document.getElementById("cmsHeroTitleEn").value = cmsConfig.heroTitleEn;
      document.getElementById("cmsHeroTitleAr").value = cmsConfig.heroTitleAr;
      document.getElementById("cmsHeroSubEn").value = cmsConfig.heroSubEn;
      document.getElementById("cmsHeroSubAr").value = cmsConfig.heroSubAr;
      document.getElementById("cmsAboutBioEn").value = cmsConfig.aboutBioEn;
      document.getElementById("cmsAboutBioAr").value = cmsConfig.aboutBioAr;
      document.getElementById("cmsAboutTitleEn").value = cmsConfig.aboutTitleEn;
      document.getElementById("cmsAboutTitleAr").value = cmsConfig.aboutTitleAr;
      document.getElementById("cmsAboutStatusEn").value = cmsConfig.aboutStatusEn;
      document.getElementById("cmsAboutStatusAr").value = cmsConfig.aboutStatusAr;
      document.getElementById("cmsResumeTitleEn").value = cmsConfig.resumeTitleEn;
      document.getElementById("cmsResumeTitleAr").value = cmsConfig.resumeTitleAr;
      document.getElementById("cmsResumeIntroEn").value = cmsConfig.resumeIntroEn;
      document.getElementById("cmsResumeIntroAr").value = cmsConfig.resumeIntroAr;
      document.getElementById("cmsPartnersTitleEn").value = cmsConfig.partnersTitleEn;
      document.getElementById("cmsPartnersTitleAr").value = cmsConfig.partnersTitleAr;

      // Populate Contact Form
      document.getElementById("cmsWaNumber").value = cmsConfig.waNumber;
      document.getElementById("cmsWaDisplay").value = cmsConfig.waDisplay;
      document.getElementById("cmsEmailAddr").value = cmsConfig.email;
      document.getElementById("cmsBehanceUrl").value = cmsConfig.behanceUrl;
      document.getElementById("cmsSocialHandle").value = cmsConfig.socialHandle;
      // Populate Identity Form
      document.getElementById("cmsColorPrimary").value = cmsConfig.primaryColor;
      document.getElementById("cmsColorPrimaryHex").textContent = cmsConfig.primaryColor;
      document.getElementById("cmsColorBg").value = cmsConfig.bgColor;
      document.getElementById("cmsColorBgHex").textContent = cmsConfig.bgColor;
      document.getElementById("cmsColorMuted").value = cmsConfig.mutedColor;
      document.getElementById("cmsColorMutedHex").textContent = cmsConfig.mutedColor;
      document.getElementById("cmsCustomLogoBrandText").value = cmsConfig.customLogoText || "";

      renderCmsPageEditors();

      // Render Projects List
      const countEl = document.getElementById("cmsProjectsCount");
      if (countEl) countEl.textContent = portfolioProjects.length;
      const listEl = document.getElementById("cmsProjectsList");
      if (listEl) {
        listEl.innerHTML = portfolioProjects.map((proj, index) => `
          <div class="ios-subcard rounded-2xl p-3.5 flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing" data-project-order-row="${proj.id}" draggable="true">
            <div class="flex items-center gap-3 min-w-0">
              <img src="${__O(proj.imageUrl, 320)}" alt="${proj.titleEn}" loading="lazy" decoding="async" class="w-14 h-14 rounded-xl object-cover shrink-0 border border-white" />
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded-full bg-obsidian text-white text-[10px] font-bold">Order ${index + 1}</span>
                  <span class="text-[10px] font-semibold text-slateText">#${proj.id}</span>
                  <span class="text-[10px] font-semibold text-slateText">${proj.categoryEn}</span>
                </div>
                <h4 class="text-xs sm:text-sm font-bold text-obsidian truncate mt-0.5">${proj.titleEn}</h4>
                <p class="text-[11px] text-slateText truncate">${proj.titleAr} • ${proj.client}</p>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-project-move="up" data-project-id="${proj.id}" ${index === 0 || cmsProjectOrderSaving ? "disabled" : ""} aria-label="Move project up" class="px-2 py-1.5 rounded-xl bg-white/80 hover:bg-white text-sm font-bold text-obsidian disabled:opacity-30">↑</button>
              <button type="button" data-project-move="down" data-project-id="${proj.id}" ${index === portfolioProjects.length - 1 || cmsProjectOrderSaving ? "disabled" : ""} aria-label="Move project down" class="px-2 py-1.5 rounded-xl bg-white/80 hover:bg-white text-sm font-bold text-obsidian disabled:opacity-30">↓</button>
              <button type="button" onclick="openProjectPage(${proj.id})" class="px-2.5 py-1.5 rounded-xl bg-white/80 hover:bg-white text-[11px] font-semibold text-obsidian">View</button>
              <button type="button" onclick="editCmsProject(${proj.id})" class="px-2.5 py-1.5 rounded-xl bg-obsidian text-white text-[11px] font-semibold hover:opacity-90">Edit</button>
              <button type="button" onclick="deleteCmsProject(${proj.id})" class="px-2.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-700 text-[11px] font-bold">✕</button>
            </div>
          </div>
        `).join("");
        listEl.querySelectorAll("[data-project-move]").forEach((button) => {
          button.addEventListener("click", () => {
            const projectId = Number(button.dataset.projectId);
            const currentIndex = portfolioProjects.findIndex((project) => project.id === projectId);
            const direction = button.dataset.projectMove === "up" ? -1 : 1;
            moveCmsProjectToIndex(projectId, currentIndex + direction);
          });
        });
        listEl.querySelectorAll("[data-project-order-row]").forEach((row) => {
          row.addEventListener("dragstart", (event) => {
            if (cmsProjectOrderSaving) {
              event.preventDefault();
              return;
            }
            event.dataTransfer?.setData("text/plain", row.dataset.projectOrderRow);
            if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
            row.classList.add("opacity-50");
          });
          row.addEventListener("dragover", (event) => {
            if (cmsProjectOrderSaving) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
          });
          row.addEventListener("drop", (event) => {
            event.preventDefault();
            if (cmsProjectOrderSaving) return;
            const projectId = Number(event.dataTransfer?.getData("text/plain"));
            const currentIndex = portfolioProjects.findIndex((project) => project.id === projectId);
            const destinationIndex = portfolioProjects.findIndex((project) => project.id === Number(row.dataset.projectOrderRow));
            if (currentIndex !== -1 && destinationIndex !== -1) {
              moveCmsProjectToIndex(projectId, destinationIndex);
            }
          });
          row.addEventListener("dragend", () => row.classList.remove("opacity-50"));
        });
        filterCmsProjectList();
      }
      renderCmsMarketingProjects();
      renderCmsMarketingPreview();
    }

    const CMS_MARKETING_FORMATS = {
      post: { width: 1080, height: 1350, label: "Post · 1080 × 1350 px" },
      story: { width: 1080, height: 1920, label: "Story · 1080 × 1920 px" }
    };
    const CMS_MARKETING_TEMPLATES = [];
    let cmsMarketingFormat = "post";
    let cmsMarketingTemplate = null;
    let cmsMarketingProjectId = null;
    let cmsMarketingRenderVersion = 0;

    function renderCmsMarketingProjects() {
      const list = document.getElementById("cmsMarketingProjects");
      const count = document.getElementById("cmsMarketingProjectsCount");
      if (!list) return;
      if (!portfolioProjects.length) {
        list.innerHTML = `<p class="col-span-2 rounded-xl bg-white/70 p-4 text-xs text-slateText">Publish a project to create a social media design.</p>`;
        if (count) count.textContent = "0 projects";
        return;
      }

      if (!portfolioProjects.some((project) => project.id === cmsMarketingProjectId)) {
        cmsMarketingProjectId = portfolioProjects[0].id;
      }
      if (count) count.textContent = `${portfolioProjects.length} projects`;
      list.innerHTML = portfolioProjects.map((project) => {
        const title = project.titleEn || project.titleAr || "Untitled project";
        return `
          <button type="button" class="cms-marketing-project${project.id === cmsMarketingProjectId ? " active" : ""}" data-marketing-project="${project.id}" role="listitem" aria-pressed="${project.id === cmsMarketingProjectId}">
            <img src="${escapeCmsHtml(__O(project.imageUrl || "", 640))}" alt="" loading="lazy" decoding="async" />
            <span>${escapeCmsHtml(title)}</span>
          </button>
        `;
      }).join("");
      list.querySelectorAll("[data-marketing-project]").forEach((button) => {
        button.addEventListener("click", () => {
          cmsMarketingProjectId = Number(button.dataset.marketingProject);
          renderCmsMarketingProjects();
          renderCmsMarketingPreview();
        });
      });
    }

    function renderCmsMarketingTemplateOptions() {
      const container = document.getElementById("cmsMarketingTemplates");
      if (!container) return;
      if (!CMS_MARKETING_TEMPLATES.length) {
        container.innerHTML = "";
        return;
      }
      container.innerHTML = CMS_MARKETING_TEMPLATES.map((template) => `
        <button type="button" class="cms-marketing-template${template.id === cmsMarketingTemplate ? " active" : ""}" data-marketing-template="${template.id}" aria-pressed="${template.id === cmsMarketingTemplate}" aria-label="Template ${template.id}: ${template.name}, ${template.mood}">
          <span class="cms-marketing-template-number">${template.id}</span>
          <span class="cms-marketing-template-copy"><strong>${template.name}</strong><small>${template.mood}</small></span>
        </button>
      `).join("");
      container.querySelectorAll("[data-marketing-template]").forEach((button) => {
        button.addEventListener("click", () => {
          cmsMarketingTemplate = button.dataset.marketingTemplate;
          container.querySelectorAll("[data-marketing-template]").forEach((templateButton) => {
            templateButton.classList.toggle("active", templateButton === button);
            templateButton.setAttribute("aria-pressed", String(templateButton === button));
          });
          renderCmsMarketingPreview();
        });
      });
    }

    function loadCmsMarketingImage(source) {
      return new Promise((resolve, reject) => {
        if (!source) {
          reject(new Error("This project does not have a cover image."));
          return;
        }
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("The project image could not be loaded. Check its URL and image-host CORS settings."));
        image.src = source;
      });
    }

    function getCmsMarketingLogoSource() {
      return new URL("assets/marketing-logo.svg", document.baseURI).href;
    }

    function getCmsMarketingLines(context, text, maxWidth) {
      const lines = [];
      let line = "";
      for (const word of String(text || "").trim().split(/\s+/).filter(Boolean)) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && context.measureText(candidate).width > maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) lines.push(line);
      return lines;
    }

    function drawCmsMarketingCover(context, image, width, height) {
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;
      context.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "rgba(10,11,13,0.28)");
      if (width > height) {
        gradient.addColorStop(0.35, "rgba(10,11,13,0.4)");
        gradient.addColorStop(0.72, "rgba(10,11,13,0.12)");
      } else {
        gradient.addColorStop(0.42, "rgba(10,11,13,0.12)");
        gradient.addColorStop(1, "rgba(10,11,13,0.88)");
      }
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    }

    function getCmsMarketingImageSources(project) {
      const gallerySources = [
        ...(Array.isArray(project.gallery) ? project.gallery.map((item) => typeof item === "string" ? item : item?.url) : []),
        ...(Array.isArray(project.mediaBlocks)
          ? project.mediaBlocks.filter((block) => block?.type === "image").map((block) => block.url)
          : [])
      ];
      return [...new Set([project.imageUrl, ...gallerySources].filter((source) => typeof source === "string" && source))].slice(0, 6);
    }

    function drawCmsMarketingImageCard(context, image, x, y, width, height, radius = 18) {
      context.save();
      context.beginPath();
      context.roundRect(x, y, width, height, radius);
      context.clip();
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;
      context.drawImage(image, x + (width - imageWidth) / 2, y + (height - imageHeight) / 2, imageWidth, imageHeight);
      context.restore();
    }

    function drawCmsMarketingPolygon(context, points, fillStyle) {
      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
      context.closePath();
      context.fillStyle = fillStyle;
      context.fill();
    }

    function drawCmsMarketingImageTriangle(context, image, sourcePoints, targetPoints) {
      const sourceWidth = image.naturalWidth || image.width;
      const sourceHeight = image.naturalHeight || image.height;
      const [source0, source1, source2] = sourcePoints;
      const [target0, target1, target2] = targetPoints;
      const sourceX1 = source1.x - source0.x;
      const sourceY1 = source1.y - source0.y;
      const sourceX2 = source2.x - source0.x;
      const sourceY2 = source2.y - source0.y;
      const determinant = sourceX1 * sourceY2 - sourceX2 * sourceY1;
      if (!determinant) return;

      const targetX1 = target1.x - target0.x;
      const targetY1 = target1.y - target0.y;
      const targetX2 = target2.x - target0.x;
      const targetY2 = target2.y - target0.y;
      const a = (targetX1 * sourceY2 - targetX2 * sourceY1) / determinant;
      const c = (targetX2 * sourceX1 - targetX1 * sourceX2) / determinant;
      const b = (targetY1 * sourceY2 - targetY2 * sourceY1) / determinant;
      const d = (targetY2 * sourceX1 - targetY1 * sourceX2) / determinant;
      const e = target0.x - a * source0.x - c * source0.y;
      const f = target0.y - b * source0.x - d * source0.y;

      context.save();
      context.beginPath();
      context.moveTo(target0.x, target0.y);
      context.lineTo(target1.x, target1.y);
      context.lineTo(target2.x, target2.y);
      context.closePath();
      context.clip();
      context.transform(a, b, c, d, e, f);
      context.drawImage(image, 0, 0, sourceWidth, sourceHeight);
      context.restore();
    }

    function drawCmsMarketingWarpedImage(context, image, points) {
      const width = image.naturalWidth || image.width;
      const height = image.naturalHeight || image.height;
      const [topLeft, topRight, bottomRight, bottomLeft] = points;
      drawCmsMarketingImageTriangle(
        context,
        image,
        [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }],
        [topLeft, topRight, bottomRight]
      );
      drawCmsMarketingImageTriangle(
        context,
        image,
        [{ x: 0, y: 0 }, { x: width, y: height }, { x: 0, y: height }],
        [topLeft, bottomRight, bottomLeft]
      );
    }

    function createCmsMarketingCampaignTile(image, project, index) {
      const tile = document.createElement("canvas");
      tile.width = 300;
      tile.height = 420;
      const tileContext = tile.getContext("2d");
      if (!tileContext) throw new Error("Your browser could not prepare a campaign image.");
      const scale = Math.max(tile.width / image.naturalWidth, tile.height / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;
      tileContext.drawImage(image, (tile.width - imageWidth) / 2, (tile.height - imageHeight) / 2, imageWidth, imageHeight);
      const gradient = tileContext.createLinearGradient(0, 0, 0, tile.height);
      gradient.addColorStop(0, "rgba(0,0,0,0.1)");
      gradient.addColorStop(0.52, "rgba(0,0,0,0)");
      gradient.addColorStop(1, "rgba(0,0,0,0.75)");
      tileContext.fillStyle = gradient;
      tileContext.fillRect(0, 0, tile.width, tile.height);
      tileContext.fillStyle = "#fff";
      tileContext.font = "700 14px 'IBM Plex Sans', sans-serif";
      tileContext.textAlign = "left";
      tileContext.textBaseline = "top";
      tileContext.fillText(cmsConfig.studioTagEn || "STUDIO", 16, 16, tile.width - 32);
      tileContext.font = "700 25px 'IBM Plex Sans', 'IBM Plex Sans Arabic', sans-serif";
      const title = project.titleEn || project.titleAr || "Featured project";
      const isArabicTitle = /[\u0600-\u06ff]/.test(title);
      const titleX = isArabicTitle ? tile.width - 16 : 16;
      tileContext.textAlign = isArabicTitle ? "right" : "left";
      tileContext.direction = isArabicTitle ? "rtl" : "ltr";
      const titleLines = getCmsMarketingLines(tileContext, title, tile.width - 32);
      titleLines.slice(0, 2).forEach((line, lineIndex) => {
        tileContext.fillText(line, titleX, tile.height - 82 + lineIndex * 30, tile.width - 32);
      });
      tileContext.fillStyle = "#47e394";
      tileContext.font = "600 14px 'IBM Plex Sans', sans-serif";
      tileContext.textAlign = "left";
      tileContext.direction = "ltr";
      tileContext.fillText((project.categoryEn || `PROJECT ${index + 1}`).toUpperCase(), 16, tile.height - 30, tile.width - 32);
      return tile;
    }

    function drawCmsMarketingShowcase(context, project, images, logo, width, height, cta, website) {
      const margin = Math.round(width * 0.075);
      context.fillStyle = "#f8f8f8";
      context.fillRect(0, 0, width, height);

      context.fillStyle = "rgba(20,22,22,0.025)";
      context.textAlign = "center";
      context.textBaseline = "top";
      context.direction = "ltr";
      context.font = `700 ${Math.round(width * 0.18)}px "IBM Plex Sans", sans-serif`;
      context.fillText("Social Media Design", width / 2, height * 0.12, width * 1.1);

      context.fillStyle = "#9a9a9a";
      context.textAlign = "center";
      context.textBaseline = "top";
      context.direction = "ltr";
      context.font = `700 ${Math.round(width * 0.012)}px "IBM Plex Sans", sans-serif`;
      context.fillText("S H A P E   Y O U R   V A L U E S", width / 2, height * 0.04);
      context.fillStyle = "#252525";
      context.font = `500 ${Math.round(width * 0.061)}px "IBM Plex Sans", sans-serif`;
      context.fillText("Social Media Design", width / 2, height * 0.13, width * 0.86);
      context.fillStyle = "#646464";
      context.font = `400 ${Math.round(width * 0.017)}px "IBM Plex Sans", sans-serif`;
      context.fillText("We enable brands to establish effective ties with their", width / 2, height * 0.19, width * 0.8);
      context.fillText("target audiences with visuals that reflect their identity and message.", width / 2, height * 0.213, width * 0.82);

      const sideWidth = Math.round(width * 0.36);
      const sideHeight = Math.round(height * 0.43);
      const sideY = Math.round(height * 0.4);
      [-1, 1].forEach((side, index) => {
        const image = images[(index + 1) % images.length];
        context.save();
        context.translate(width * (side < 0 ? 0.12 : 0.88), sideY + sideHeight / 2);
        context.rotate(side * 0.12);
        context.shadowColor = "rgba(20,25,25,0.18)";
        context.shadowBlur = width * 0.018;
        context.shadowOffsetY = height * 0.01;
        context.fillStyle = "#fff";
        context.beginPath();
        context.roundRect(-sideWidth / 2, -sideHeight / 2, sideWidth, sideHeight, width * 0.025);
        context.fill();
        drawCmsMarketingImageCard(context, image, -sideWidth / 2 + 2, -sideHeight / 2 + 2, sideWidth - 4, sideHeight - 4, width * 0.023);
        context.fillStyle = "rgba(12,14,15,0.55)";
        context.fillRect(-sideWidth / 2 + 2, sideHeight * 0.25, sideWidth - 4, sideHeight * 0.18);
        context.fillStyle = "#fff";
        context.font = `700 ${Math.round(width * 0.016)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
        context.textAlign = "left";
        context.textBaseline = "middle";
        context.fillText(project.titleEn || project.titleAr || "Featured project", -sideWidth * 0.38, sideHeight * 0.34, sideWidth * 0.74);
        context.restore();
      });

      const cardX = Math.round(width * 0.225);
      const cardY = Math.round(height * 0.275);
      const cardWidth = Math.round(width * 0.55);
      const cardHeight = Math.round(height * 0.575);
      context.save();
      context.shadowColor = "rgba(20,25,25,0.18)";
      context.shadowBlur = width * 0.035;
      context.shadowOffsetY = height * 0.012;
      context.fillStyle = "#fff";
      context.beginPath();
      context.roundRect(cardX, cardY, cardWidth, cardHeight, width * 0.03);
      context.fill();
      context.restore();
      drawCmsMarketingImageCard(
        context,
        images[0],
        cardX + 2,
        cardY + Math.round(cardHeight * 0.39),
        cardWidth - 4,
        Math.round(cardHeight * 0.61),
        width * 0.025
      );

      const title = project.titleEn || project.titleAr || "Featured project";
      const isArabicTitle = /[\u0600-\u06ff]/.test(title);
      const titleX = isArabicTitle ? cardX + cardWidth - margin * 0.38 : cardX + margin * 0.38;
      context.textAlign = isArabicTitle ? "right" : "left";
      context.direction = isArabicTitle ? "rtl" : "ltr";
      context.textBaseline = "top";
      context.fillStyle = "#818686";
      context.font = `600 ${Math.round(width * 0.016)}px "IBM Plex Sans", sans-serif`;
      context.fillText((project.categoryEn || "SELECTED PROJECT").toUpperCase(), titleX, cardY + cardHeight * 0.07, cardWidth - margin * 0.76);
      context.fillStyle = "#17191a";
      let titleSize = Math.round(width * 0.033);
      let titleLines;
      do {
        context.font = `700 ${titleSize}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
        titleLines = getCmsMarketingLines(context, title, cardWidth - margin * 0.76);
        if (titleLines.length <= 2 || titleSize <= 28) break;
        titleSize -= 3;
      } while (titleSize > 25);
      titleLines.slice(0, 2).forEach((line, index) => {
        context.fillText(line, titleX, cardY + cardHeight * 0.13 + index * titleSize * 1.15, cardWidth - margin * 0.76);
      });
      const summary = project.summaryEn || project.summaryAr || project.solutionEn || project.solutionAr || "";
      if (summary) {
        context.fillStyle = "#62696a";
        context.font = `400 ${Math.round(width * 0.014)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
        const summaryLines = getCmsMarketingLines(context, summary, cardWidth * 0.59);
        summaryLines.slice(0, 2).forEach((line, index) => {
          context.fillText(line, titleX, cardY + cardHeight * 0.24 + index * width * 0.021, cardWidth * 0.59);
        });
      }
      const thumbnailSize = Math.round(width * 0.045);
      for (let index = 0; index < 3; index += 1) {
        const thumbnail = images[(index + 1) % images.length];
        const thumbnailX = cardX + cardWidth * (0.7 + index * 0.09);
        const thumbnailY = cardY + cardHeight * 0.12;
        context.save();
        context.beginPath();
        context.arc(thumbnailX + thumbnailSize / 2, thumbnailY + thumbnailSize / 2, thumbnailSize / 2, 0, Math.PI * 2);
        context.clip();
        context.drawImage(thumbnail, thumbnailX, thumbnailY, thumbnailSize, thumbnailSize);
        context.restore();
      }
      const ctaWidth = Math.min(cardWidth * 0.58, width * 0.34);
      const ctaHeight = Math.round(height * 0.045);
      const ctaX = cardX + cardWidth * 0.06;
      const ctaY = cardY + cardHeight * 0.89;
      context.fillStyle = "rgba(10,12,13,0.78)";
      context.beginPath();
      context.roundRect(ctaX, ctaY, ctaWidth, ctaHeight, ctaHeight / 2);
      context.fill();
      context.fillStyle = "#fff";
      const isArabicCta = /[\u0600-\u06ff]/.test(cta);
      context.textAlign = isArabicCta ? "right" : "left";
      context.direction = isArabicCta ? "rtl" : "ltr";
      context.textBaseline = "middle";
      context.font = `600 ${Math.round(width * 0.016)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
      context.fillText(cta, isArabicCta ? ctaX + ctaWidth * 0.92 : ctaX + ctaWidth * 0.08, ctaY + ctaHeight / 2, ctaWidth * 0.84);

      const footerY = Math.round(height * 0.885);
      const footerWidth = Math.round(width * 0.58);
      const footerHeight = Math.round(height * 0.085);
      const footerX = (width - footerWidth) / 2;
      context.fillStyle = "rgba(255,255,255,0.74)";
      context.beginPath();
      context.roundRect(footerX, footerY, footerWidth, footerHeight, footerHeight / 2);
      context.fill();
      const footerLogoWidth = footerWidth * 0.13;
      const footerLogoHeight = footerHeight * 0.58;
      const footerLogoScale = Math.min(footerLogoWidth / logo.naturalWidth, footerLogoHeight / logo.naturalHeight);
      const drawnFooterLogoWidth = logo.naturalWidth * footerLogoScale;
      const drawnFooterLogoHeight = logo.naturalHeight * footerLogoScale;
      context.drawImage(
        logo,
        footerX + footerWidth * 0.045,
        footerY + (footerHeight - drawnFooterLogoHeight) / 2,
        drawnFooterLogoWidth,
        drawnFooterLogoHeight
      );
      context.fillStyle = "#9b9b9b";
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.direction = "ltr";
      context.font = `600 ${Math.round(width * 0.013)}px "IBM Plex Sans", sans-serif`;
      context.fillText(cmsConfig.customLogoText || cmsConfig.studioTagEn || "BRANDING STUDIO", footerX + footerWidth * 0.2, footerY + footerHeight / 2, footerWidth * 0.16);
      context.fillStyle = "#303030";
      context.textAlign = "center";
      context.font = `600 ${Math.round(width * 0.012)}px "IBM Plex Sans", sans-serif`;
      context.fillText("SOCIAL MEDIA DESIGN  |  MARKETING", footerX + footerWidth * 0.62, footerY + footerHeight / 2, footerWidth * 0.38);
      context.fillStyle = "rgba(20,20,20,0.18)";
      context.textAlign = "right";
      context.font = `700 ${Math.round(width * 0.05)}px Georgia, serif`;
      context.fillText("36", footerX + footerWidth * 0.94, footerY + footerHeight / 2 + height * 0.005);
      context.fillStyle = "#9b9b9b";
      context.textAlign = "center";
      context.font = `500 ${Math.round(width * 0.011)}px "IBM Plex Sans", sans-serif`;
      context.fillText(website, width / 2, footerY + footerHeight * 0.82, footerWidth * 0.55);
    }

    function drawCmsMarketingCampaign(context, project, images, logo, width, height, cta, website) {
      context.fillStyle = "#030404";
      context.fillRect(0, 0, width, height);

      const outerScreen = [
        { x: width * 0.008, y: height * 0.025 },
        { x: width * 0.995, y: height * 0.002 },
        { x: width * 0.993, y: height * 0.70 },
        { x: width * 0.008, y: height * 0.735 }
      ];
      drawCmsMarketingPolygon(context, outerScreen, "#151819");
      context.beginPath();
      context.moveTo(outerScreen[0].x, outerScreen[0].y);
      context.lineTo(outerScreen[1].x, outerScreen[1].y);
      context.strokeStyle = "#c8b880";
      context.lineWidth = Math.max(2, width * 0.004);
      context.stroke();
      const screen = [
        { x: width * 0.025, y: height * 0.045 },
        { x: width * 0.978, y: height * 0.025 },
        { x: width * 0.976, y: height * 0.68 },
        { x: width * 0.025, y: height * 0.712 }
      ];
      drawCmsMarketingPolygon(context, screen, "#222729");

      const getScreenPoint = (u, v) => {
        const topX = screen[0].x + (screen[1].x - screen[0].x) * u;
        const topY = screen[0].y + (screen[1].y - screen[0].y) * u;
        const bottomX = screen[3].x + (screen[2].x - screen[3].x) * u;
        const bottomY = screen[3].y + (screen[2].y - screen[3].y) * u;
        return { x: topX + (bottomX - topX) * v, y: topY + (bottomY - topY) * v };
      };

      drawCmsMarketingPolygon(context, [
        getScreenPoint(0, 0),
        getScreenPoint(1, 0),
        getScreenPoint(1, 0.055),
        getScreenPoint(0, 0.055)
      ], "#141819");
      context.fillStyle = "#b4b6b5";
      context.beginPath();
      context.arc(width * 0.046, height * 0.068, width * 0.004, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#687071";
      context.font = `600 ${Math.round(width * 0.012)}px "IBM Plex Sans", sans-serif`;
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.fillText("Campaign preview", width * 0.06, height * 0.068, width * 0.25);

      const gridTop = 0.075;
      const gridBottom = 0.96;
      const horizontalGap = 0.012;
      const verticalGap = 0.025;
      const rowHeight = (gridBottom - gridTop - verticalGap) / 2;
      const columnWidth = (1 - horizontalGap * 3 - 0.018) / 4;
      for (let index = 0; index < 8; index += 1) {
        const row = Math.floor(index / 4);
        const column = index % 4;
        const left = 0.009 + column * (columnWidth + horizontalGap);
        const top = gridTop + row * (rowHeight + verticalGap);
        const tile = createCmsMarketingCampaignTile(images[index % images.length], project, index);
        const tilePoints = [
          getScreenPoint(left, top),
          getScreenPoint(left + columnWidth, top),
          getScreenPoint(left + columnWidth, top + rowHeight),
          getScreenPoint(left, top + rowHeight)
        ];
        drawCmsMarketingWarpedImage(context, tile, tilePoints);
      }

      context.fillStyle = "#fff";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.direction = "ltr";
      context.font = `italic 700 ${Math.round(Math.min(width * 0.21, height * 0.13))}px Georgia, serif`;
      context.fillText("Portfólio", width / 2, height * 0.765, width * 0.9);

      const title = project.titleEn || project.titleAr || "Featured project";
      const isArabicTitle = /[\u0600-\u06ff]/.test(title);
      context.fillStyle = "rgba(255,255,255,0.86)";
      context.font = `500 ${Math.round(width * 0.03)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
      context.textAlign = "center";
      context.direction = isArabicTitle ? "rtl" : "ltr";
      context.fillText(title, width / 2, height * 0.84, width * 0.84);
      context.fillStyle = "rgba(255,255,255,0.76)";
      context.font = `500 ${Math.round(width * 0.022)}px "IBM Plex Sans", sans-serif`;
      context.direction = "ltr";
      context.fillText((project.categoryEn || "SOCIAL MEDIA").toUpperCase(), width / 2, height * 0.875, width * 0.82);

      const brandY = height * 0.94;
      const brandSize = Math.round(width * 0.055);
      context.save();
      context.beginPath();
      context.arc(width * 0.12, brandY, brandSize * 0.72, 0, Math.PI * 2);
      context.fillStyle = "#47e394";
      context.fill();
      context.drawImage(logo, width * 0.12 - brandSize * 0.5, brandY - brandSize * 0.32, brandSize, brandSize * 0.64);
      context.restore();
      context.fillStyle = "#47e394";
      context.font = `700 ${Math.round(width * 0.032)}px "IBM Plex Sans", sans-serif`;
      context.textAlign = "left";
      context.direction = "ltr";
      context.textBaseline = "middle";
      context.fillText(cmsConfig.studioTagEn || "Studio", width * 0.18, brandY, width * 0.28);

      const buttonWidth = Math.min(width * 0.42, Math.max(width * 0.32, context.measureText(cta).width + width * 0.09));
      const buttonHeight = Math.round(height * 0.055);
      const buttonX = width - width * 0.06 - buttonWidth;
      const buttonY = Math.round(height * 0.94 - buttonHeight / 2);
      context.fillStyle = "#31e58c";
      context.beginPath();
      context.roundRect(buttonX, buttonY, buttonWidth, buttonHeight, buttonHeight / 2);
      context.fill();
      context.fillStyle = "#07150d";
      context.font = `700 ${Math.round(width * 0.02)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
      context.textAlign = "center";
      context.direction = /[\u0600-\u06ff]/.test(cta) ? "rtl" : "ltr";
      context.fillText(cta, buttonX + buttonWidth / 2, buttonY + buttonHeight / 2, buttonWidth * 0.82);
      context.fillStyle = "rgba(255,255,255,0.62)";
      context.font = `500 ${Math.round(width * 0.014)}px "IBM Plex Sans", sans-serif`;
      context.textAlign = "center";
      context.direction = "ltr";
      context.fillText(website, width / 2, height * 0.985, width * 0.6);
    }

    function createCmsMarketingLogoVariant(logo, color) {
      const variant = document.createElement("canvas");
      variant.width = logo.naturalWidth || logo.width;
      variant.height = logo.naturalHeight || logo.height;
      const variantContext = variant.getContext("2d");
      if (!variantContext) throw new Error("Your browser could not prepare the supplied brand logo.");
      variantContext.drawImage(logo, 0, 0, variant.width, variant.height);
      variantContext.globalCompositeOperation = "source-in";
      variantContext.fillStyle = color;
      variantContext.fillRect(0, 0, variant.width, variant.height);
      return variant;
    }

    function drawCmsMarketingEducationHeadline(context, text, x, y, maxWidth, fontSize, color, maxLines = 3, serif = false) {
      const isArabic = /[\u0600-\u06ff]/.test(text);
      context.textAlign = isArabic ? "right" : "left";
      context.direction = isArabic ? "rtl" : "ltr";
      context.textBaseline = "top";
      context.fillStyle = color;
      let size = fontSize;
      let lines;
      do {
        context.font = `700 ${size}px ${serif ? "Georgia, serif" : '"IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif'}`;
        lines = getCmsMarketingLines(context, text, maxWidth);
        if (lines.length <= maxLines || size <= 19) break;
        size -= 2;
      } while (size > 17);
      lines.slice(0, maxLines).forEach((line, index) => {
        context.fillText(line, x, y + index * size * 1.12, maxWidth);
      });
      return Math.min(lines.length, maxLines) * size * 1.12;
    }

    function drawCmsMarketingEducationLogo(context, logo, x, y, width, height) {
      const scale = Math.min(width / (logo.naturalWidth || logo.width), height / (logo.naturalHeight || logo.height));
      const drawnWidth = (logo.naturalWidth || logo.width) * scale;
      const drawnHeight = (logo.naturalHeight || logo.height) * scale;
      context.drawImage(logo, x, y + (height - drawnHeight) / 2, drawnWidth, drawnHeight);
    }

    function drawCmsMarketingEducationTile(context, image, logos, project, cta, x, y, width, height, index) {
      const isGreen = index % 2 === 0;
      const background = isGreen ? "#286b40" : "#f4efcf";
      const foreground = isGreen ? "#f5edbd" : "#214c32";
      const muted = isGreen ? "rgba(246,239,197,0.76)" : "rgba(33,76,50,0.7)";
      const logo = isGreen ? logos.light : logos.dark;
      const title = project.titleEn || project.titleAr || "Featured project";
      const summary = project.summaryEn || project.summaryAr || project.solutionEn || project.solutionAr || project.categoryEn || "";
      const logoX = x + width * 0.07;
      const logoY = y + height * 0.045;
      const logoWidth = width * 0.31;
      const logoHeight = height * 0.07;

      context.save();
      context.beginPath();
      context.roundRect(x, y, width, height, width * 0.035);
      context.clip();
      context.fillStyle = background;
      context.fillRect(x, y, width, height);

      if (index === 0) {
        drawCmsMarketingImageCard(context, image, x, y, width, height, width * 0.035);
        const shade = context.createLinearGradient(0, y, 0, y + height);
        shade.addColorStop(0, "rgba(9,43,23,0.72)");
        shade.addColorStop(0.42, "rgba(9,43,23,0.1)");
        shade.addColorStop(1, "rgba(9,43,23,0.78)");
        context.fillStyle = shade;
        context.fillRect(x, y, width, height);
        drawCmsMarketingEducationLogo(context, logo, logoX, logoY, logoWidth, logoHeight);
        context.fillStyle = muted;
        context.font = `600 ${Math.round(width * 0.045)}px "IBM Plex Sans", sans-serif`;
        context.textAlign = "left";
        context.direction = "ltr";
        context.fillText((project.categoryEn || "FEATURED PROJECT").toUpperCase(), logoX, y + height * 0.48, width * 0.82);
        drawCmsMarketingEducationHeadline(context, title, logoX, y + height * 0.55, width * 0.82, width * 0.095, foreground, 3, true);
        context.fillStyle = "#e9c963";
        context.font = `700 ${Math.round(width * 0.042)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
        context.textAlign = "left";
        context.fillText(cta, logoX, y + height * 0.9, width * 0.8);
      } else {
        drawCmsMarketingEducationLogo(context, logo, logoX, logoY, logoWidth, logoHeight);
        if (index === 1) {
          context.fillStyle = muted;
          context.font = `700 ${Math.round(width * 0.19)}px Georgia, serif`;
          context.textAlign = "center";
          context.direction = "ltr";
          context.fillText("01  02  03", x + width / 2, y + height * 0.24, width * 0.92);
          context.fillStyle = "rgba(31,96,57,0.1)";
          context.font = `700 ${Math.round(width * 0.35)}px Georgia, serif`;
          context.fillText("LEARN", x + width / 2, y + height * 0.32, width * 0.95);
          drawCmsMarketingEducationHeadline(context, title, x + width / 2, y + height * 0.57, width * 0.84, width * 0.09, foreground, 3, true);
          context.fillStyle = muted;
          context.font = `500 ${Math.round(width * 0.044)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
          context.textAlign = "center";
          context.fillText(summary, x + width / 2, y + height * 0.84, width * 0.82);
        } else if (index === 2) {
          drawCmsMarketingImageCard(context, image, x + width * 0.48, y + height * 0.22, width * 0.54, height * 0.78, width * 0.025);
          context.fillStyle = "#e8c85d";
          context.beginPath();
          context.arc(x + width * 0.15, y + height * 0.47, width * 0.038, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = muted;
          context.font = `600 ${Math.round(width * 0.043)}px "IBM Plex Sans", sans-serif`;
          context.textAlign = "left";
          context.fillText("ONLINE", x + width * 0.07, y + height * 0.34, width * 0.4);
          drawCmsMarketingEducationHeadline(context, title, x + width * 0.07, y + height * 0.43, width * 0.4, width * 0.09, foreground, 4, true);
          context.fillStyle = foreground;
          context.font = `700 ${Math.round(width * 0.038)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
          context.textAlign = "left";
          context.fillText(cta, x + width * 0.07, y + height * 0.87, width * 0.4);
        } else if (index === 3) {
          drawCmsMarketingWarpedImage(context, image, [
            { x: x + width * 0.48, y: y + height * 0.32 },
            { x: x + width * 1.03, y: y + height * 0.18 },
            { x: x + width * 1.03, y: y + height * 1.04 },
            { x: x + width * 0.48, y: y + height * 0.94 }
          ]);
          context.fillStyle = "#1f6039";
          context.beginPath();
          context.ellipse(x + width * 0.23, y + height * 0.64, width * 0.22, height * 0.35, -0.22, 0, Math.PI * 2);
          context.fill();
          drawCmsMarketingEducationHeadline(context, title, x + width * 0.08, y + height * 0.36, width * 0.5, width * 0.09, foreground, 4, true);
          context.fillStyle = muted;
          context.font = `500 ${Math.round(width * 0.043)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
          context.textAlign = "left";
          context.fillText(summary, x + width * 0.08, y + height * 0.72, width * 0.4);
        } else if (index === 4) {
          context.fillStyle = "rgba(245,237,189,0.1)";
          context.font = `700 ${Math.round(width * 0.32)}px Georgia, serif`;
          context.textAlign = "center";
          context.direction = "ltr";
          context.fillText("A+", x + width * 0.76, y + height * 0.34, width * 0.48);
          drawCmsMarketingEducationHeadline(context, title, x + width / 2, y + height * 0.23, width * 0.82, width * 0.09, foreground, 3, true);
          drawCmsMarketingImageCard(context, image, x + width * 0.08, y + height * 0.56, width * 0.84, height * 0.4, width * 0.025);
          context.fillStyle = "#e9c963";
          context.font = `600 ${Math.round(width * 0.038)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
          context.textAlign = "left";
          context.fillText(cta, x + width * 0.1, y + height * 0.91, width * 0.78);
        } else {
          drawCmsMarketingImageCard(context, image, x + width * 0.48, y + height * 0.22, width * 0.53, height * 0.78, width * 0.025);
          context.fillStyle = "#dfc35f";
          context.font = `italic 700 ${Math.round(width * 0.095)}px Georgia, serif`;
          context.textAlign = "left";
          context.fillText("01 → 02", x + width * 0.08, y + height * 0.32, width * 0.72);
          drawCmsMarketingEducationHeadline(context, title, x + width * 0.08, y + height * 0.44, width * 0.4, width * 0.085, foreground, 4, true);
          context.fillStyle = muted;
          context.font = `500 ${Math.round(width * 0.04)}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
          context.textAlign = "left";
          context.fillText(summary, x + width * 0.08, y + height * 0.76, width * 0.37);
        }
      }

      if (index !== 0) {
        context.fillStyle = index % 2 === 0 ? "#e8c85d" : "#1f6039";
        context.beginPath();
        context.arc(x + width * 0.91, y + height * 0.11, width * 0.025, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    function drawCmsMarketingOnlineEducation(context, project, images, logo, width, height, cta, website) {
      const background = "#07190c";
      const margin = width * 0.09;
      const gap = width * 0.01;
      const gridTop = height * 0.09;
      const gridBottom = height * 0.87;
      const rowGap = height * 0.012;
      const tileWidth = (width - margin * 2 - gap * 2) / 3;
      const tileHeight = (gridBottom - gridTop - rowGap) / 2;
      const logoVariants = {
        light: createCmsMarketingLogoVariant(logo, "#f5edbd"),
        dark: createCmsMarketingLogoVariant(logo, "#214c32")
      };

      context.fillStyle = background;
      context.fillRect(0, 0, width, height);
      context.fillStyle = "#f3edc8";
      context.font = `500 ${Math.round(width * 0.018)}px "IBM Plex Sans", sans-serif`;
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.direction = "ltr";
      context.fillText("IG, Covers, Facebook ADS", margin, height * 0.052, width * 0.48);
      const projectLabel = `for ${project.titleEn || project.titleAr || "your project"}`;
      context.font = `italic 500 ${Math.round(width * 0.018)}px Georgia, serif`;
      context.textAlign = "right";
      context.fillText(projectLabel, width - margin, height * 0.052, width * 0.48);

      for (let index = 0; index < 6; index += 1) {
        const row = Math.floor(index / 3);
        const column = index % 3;
        const x = margin + column * (tileWidth + gap);
        const y = gridTop + row * (tileHeight + rowGap);
        drawCmsMarketingEducationTile(context, images[index % images.length], logoVariants, project, cta, x, y, tileWidth, tileHeight, index);
      }

      context.fillStyle = "#f3edc8";
      context.font = `500 ${Math.round(width * 0.017)}px "IBM Plex Sans", sans-serif`;
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.fillText("Design crafted", margin, height * 0.944, width * 0.28);
      context.fillStyle = "rgba(243,237,200,0.68)";
      context.font = `500 ${Math.round(width * 0.014)}px "IBM Plex Sans", sans-serif`;
      context.textAlign = "center";
      context.fillText(website, width / 2, height * 0.944, width * 0.4);
      context.fillStyle = "#f3edc8";
      context.textAlign = "right";
      context.font = `500 ${Math.round(width * 0.017)}px "IBM Plex Sans", sans-serif`;
      context.fillText(`by ${cmsConfig.customLogoText || cmsConfig.studioTagEn || "Studio"}`, width - margin, height * 0.944, width * 0.22);
      drawCmsMarketingEducationLogo(context, logoVariants.light, width - margin - width * 0.1, height * 0.957, width * 0.1, height * 0.025);
    }

    function drawCmsMarketingGlassPanel(context, x, y, width, height, radius, dark, opacity = 0.74) {
      const blurCanvas = document.createElement("canvas");
      blurCanvas.width = Math.max(1, Math.ceil(width));
      blurCanvas.height = Math.max(1, Math.ceil(height));
      const blurContext = blurCanvas.getContext("2d");
      context.save();
      context.beginPath();
      context.roundRect(x, y, width, height, radius);
      context.clip();
      if (blurContext) {
        blurContext.filter = `blur(${Math.max(4, Math.round(Math.min(width, height) * 0.08))}px)`;
        blurContext.drawImage(context.canvas, x, y, width, height, 0, 0, blurCanvas.width, blurCanvas.height);
        context.drawImage(blurCanvas, x, y, width, height);
      }
      context.fillStyle = dark ? `rgba(55,56,58,${opacity})` : `rgba(255,255,255,${opacity})`;
      context.fillRect(x, y, width, height);
      context.strokeStyle = dark ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.88)";
      context.lineWidth = Math.max(1.5, width * 0.002);
      context.beginPath();
      context.roundRect(x, y, width, height, radius);
      context.stroke();
      context.restore();
    }

    function drawCmsMarketingPremiumPhoto(context, image, box, index, template, width, height) {
      const x = box.x * width;
      const y = box.y * height;
      const boxWidth = box.w * width;
      const boxHeight = box.h * height;
      const rotation = box.rotation || 0;
      const radius = Math.max(12, Math.min(boxWidth, boxHeight) * 0.055);

      context.save();
      context.translate(x + boxWidth / 2, y + boxHeight / 2);
      context.rotate(rotation);
      context.shadowColor = template.dark ? "rgba(0,0,0,0.5)" : "rgba(26,41,31,0.2)";
      context.shadowBlur = Math.min(width, height) * 0.022;
      context.shadowOffsetY = Math.min(width, height) * 0.01;
      context.fillStyle = template.dark ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.9)";
      const drawX = -boxWidth / 2;
      const drawY = -boxHeight / 2;
      context.beginPath();
      context.roundRect(drawX, drawY, boxWidth, boxHeight, radius);
      context.fill();
      context.save();
      context.clip();
      const scale = Math.max(boxWidth / image.naturalWidth, boxHeight / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;
      context.drawImage(image, -imageWidth / 2, -imageHeight / 2, imageWidth, imageHeight);
      context.restore();

      context.shadowColor = "transparent";
      context.lineWidth = Math.max(2, width * 0.002);
      context.strokeStyle = template.dark ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.95)";
      context.beginPath();
      context.roundRect(drawX + context.lineWidth / 2, drawY + context.lineWidth / 2, boxWidth - context.lineWidth, boxHeight - context.lineWidth, radius);
      context.stroke();

      const badgeSize = Math.max(30, Math.min(boxWidth, boxHeight) * 0.16);
      const badgeX = drawX + boxWidth * 0.07;
      const badgeY = drawY + boxHeight * 0.07;
      context.fillStyle = template.dark ? "rgba(7,16,13,0.78)" : "rgba(255,255,255,0.88)";
      context.beginPath();
      context.roundRect(badgeX, badgeY, badgeSize, badgeSize * 0.62, badgeSize * 0.24);
      context.fill();
      context.fillStyle = template.dark ? "#f5f4ed" : "#18251b";
      context.font = `700 ${Math.max(12, Math.round(badgeSize * 0.34))}px "IBM Plex Sans", sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(String(index + 1).padStart(2, "0"), badgeX + badgeSize / 2, badgeY + badgeSize * 0.31);
      context.restore();
    }

    function getCmsMarketingPhotoLayout(layout, width, height) {
      const story = height / width > 1.5;
      const top = story ? 0.25 : 0.22;
      const rowGap = story ? 0.07 : 0.025;
      const box = (x, y, w, rotation = 0) => ({
        x,
        y,
        w,
        h: w * width / height * (4 / 3),
        rotation
      });
      const row3 = (y, w = 0.28, xs = [0.055, 0.36, 0.665], rotations = [0, 0, 0]) =>
        xs.map((x, index) => box(x, y, w, rotations[index] || 0));
      const standardHeight = 0.28 * width / height * (4 / 3);
      const secondRow = top + standardHeight + rowGap;
      const smallWidth = story ? 0.22 : 0.17;
      const smallHeight = smallWidth * width / height * (4 / 3);
      const smallGap = story ? 0.025 : 0.02;
      const smallSecondRow = top + smallHeight + smallGap;
      const smallThirdRow = smallSecondRow + smallHeight + smallGap;

      switch (layout) {
        case "bento":
        case "spotlight": {
          const heroWidth = 0.34;
          const heroHeight = heroWidth * width / height * (4 / 3);
          const stackHeight = smallHeight * 3 + smallGap * 2;
          const heroY = top + (stackHeight - heroHeight) / 2;
          const leftHero = layout === "bento";
          const heroX = leftHero ? 0.055 : 0.605;
          const thumbXs = leftHero ? [0.47, 0.70] : [0.07, 0.30];
          const lastThumbX = leftHero ? 0.585 : 0.185;
          const thumbnails = [
            box(thumbXs[0], top, smallWidth), box(thumbXs[1], top, smallWidth),
            box(thumbXs[0], smallSecondRow, smallWidth), box(thumbXs[1], smallSecondRow, smallWidth),
            box(lastThumbX, smallThirdRow, smallWidth)
          ];
          return [box(heroX, heroY, heroWidth), ...thumbnails];
        }
        case "editorial":
          return [
            box(0.06, top, 0.17), box(0.06, smallSecondRow, 0.17), box(0.06, smallThirdRow, 0.17),
            box(0.60, top + (smallHeight * 3 + smallGap * 2 - 0.34 * width / height * (4 / 3)) / 2, 0.34),
            box(0.29, top, 0.17), box(0.29, smallSecondRow, 0.17)
          ];
        case "filmstrip":
          return row3(top, 0.28).concat(row3(secondRow, 0.28));
        case "editorial-pair": {
          const largeWidth = 0.34;
          const lowerRow = top + largeWidth * width / height * (4 / 3) + rowGap;
          return [
            box(0.11, top, largeWidth), box(0.55, top, largeWidth),
            ...[0.055, 0.28, 0.505, 0.73].map((x) => box(x, lowerRow, 0.16))
          ];
        }
        case "masonry": {
          const lowerRow = top + smallHeight + (story ? 0.06 : 0.045);
          return [
            ...[0.055, 0.28, 0.505, 0.73].map((x) => box(x, top, 0.16)),
            box(0.16, lowerRow, 0.32), box(0.52, lowerRow, 0.32)
          ];
        }
        case "polaroid":
          return [
            ...row3(top + 0.01, 0.26, [0.055, 0.37, 0.685], [-0.012, 0, 0.012]),
            ...row3(top + 0.26 * width / height * (4 / 3) + rowGap, 0.26, [0.055, 0.37, 0.685], [0.01, -0.012, 0])
          ];
        case "twin":
          return [
            box(0.20, top, smallWidth), box(0.62, top, smallWidth),
            box(0.20, smallSecondRow, smallWidth), box(0.62, smallSecondRow, smallWidth),
            box(0.20, smallThirdRow, smallWidth), box(0.62, smallThirdRow, smallWidth)
          ];
        case "rail":
          return [
            ...row3(top, 0.26, [0.055, 0.37, 0.685]),
            ...row3(secondRow, 0.26, [0.15, 0.37, 0.59])
          ];
        case "magazine": {
          const smallRow = top;
          const largeRow = smallRow + 0.22 * width / height * (4 / 3) + rowGap;
          return [
            ...row3(smallRow, 0.22, [0.055, 0.39, 0.725]),
            ...row3(largeRow, 0.28)
          ];
        }
        case "panorama": {
          const smallRow = top;
          const largeRow = smallRow + 0.18 * width / height * (4 / 3) + smallGap;
          return [
            ...row3(smallRow, 0.18, [0.055, 0.41, 0.765]),
            ...row3(largeRow, 0.27, [0.055, 0.365, 0.675])
          ];
        }
        case "window": {
          const heroWidth = 0.34;
          const heroY = top + 0.18;
          const lowerY = top + standardHeight + 0.12;
          return [
            box(0.33, heroY, heroWidth),
            ...row3(top, 0.16, [0.055, 0.42, 0.785]),
            box(0.08, lowerY, 0.17),
            box(0.75, lowerY, 0.17)
          ];
        }
        case "bubbles":
          return [
            ...row3(top, 0.24, [0.055, 0.38, 0.705]),
            ...row3(top + 0.24 * width / height * (4 / 3) + rowGap, 0.24, [0.17, 0.38, 0.59])
          ];
        case "noir-orbit":
          return [
            box(0.12, top, 0.18), box(0.70, top, 0.18),
            box(0.12, smallSecondRow, 0.18), box(0.70, smallSecondRow, 0.18),
            box(0.12, smallThirdRow, 0.18), box(0.70, smallThirdRow, 0.18)
          ];
        case "diagonal":
          return [
            ...row3(top, 0.24, [0.055, 0.38, 0.705], [-0.012, 0.01, -0.008]),
            ...row3(top + 0.24 * width / height * (4 / 3) + rowGap, 0.24, [0.15, 0.43, 0.71], [0.008, -0.01, 0.012])
          ];
        case "midnight-grid":
          return [
            ...row3(top, 0.28, [0.055, 0.36, 0.665]),
            ...row3(secondRow, 0.28, [0.055, 0.36, 0.665])
          ];
        case "floating":
          return [
            ...row3(top + 0.015, 0.25, [0.055, 0.375, 0.695], [-0.008, 0.008, -0.008]),
            ...row3(top + 0.25 * width / height * (4 / 3) + rowGap, 0.25, [0.12, 0.375, 0.63], [0.008, -0.008, 0.008])
          ];
        case "neon":
          return [
            box(0.20, top, smallWidth), box(0.42, top, smallWidth), box(0.64, top, smallWidth),
            box(0.09, smallSecondRow, smallWidth), box(0.42, smallSecondRow, smallWidth), box(0.75, smallSecondRow, smallWidth)
          ];
        case "columns":
          return [
            box(0.055, top, 0.26), box(0.37, top, 0.26), box(0.685, top, 0.26),
            box(0.055, top + 0.26 * width / height * (4 / 3) + rowGap, 0.26),
            box(0.37, top + 0.26 * width / height * (4 / 3) + rowGap, 0.26),
            box(0.685, top + 0.26 * width / height * (4 / 3) + rowGap, 0.26)
          ];
        case "glass-wall":
          return [
            ...row3(top, 0.27, [0.055, 0.365, 0.675], [-0.008, 0.008, -0.008]),
            ...row3(top + 0.27 * width / height * (4 / 3) + rowGap, 0.27, [0.055, 0.365, 0.675], [0.008, -0.008, 0.008])
          ];
        default:
          return row3(top).concat(row3(secondRow));
      }
    }

    function getCmsMarketingTitleBox(titlePosition) {
      const boxes = {
        "top-left": { x: 0.055, y: 0.055, w: 0.77, h: 0.15, align: "left" },
        "top-right": { x: 0.22, y: 0.055, w: 0.725, h: 0.15, align: "right" },
        "top-center": { x: 0.09, y: 0.055, w: 0.82, h: 0.15, align: "center" },
        center: { x: 0.14, y: 0.415, w: 0.72, h: 0.19, align: "center" },
        "bottom-left": { x: 0.055, y: 0.645, w: 0.78, h: 0.15, align: "left" }
      };
      return boxes[titlePosition] || boxes["top-left"];
    }

    function drawCmsMarketingPremiumTitle(context, title, cta, template, box, width, height) {
      const x = box.x * width;
      const y = box.y * height;
      const boxWidth = box.w * width;
      const boxHeight = box.h * height;
      drawCmsMarketingGlassPanel(context, x, y, boxWidth, boxHeight, Math.max(18, width * 0.025), template.dark, 0.77);
      context.save();
      context.textAlign = box.align;
      context.textBaseline = "top";
      context.direction = /[\u0600-\u06FF]/.test(title) ? "rtl" : "ltr";
      let fontSize = Math.round(width * 0.076);
      let lines = [];
      do {
        context.font = `700 ${fontSize}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
        lines = getCmsMarketingLines(context, title, boxWidth * 0.86);
        if (lines.length > 2) fontSize -= 3;
      } while (lines.length > 2 && fontSize > width * 0.043);
      const lineHeight = fontSize * 1.03;
      const titleHeight = Math.min(boxHeight * 0.72, lineHeight * Math.min(lines.length, 2));
      const textX = box.align === "left" ? x + boxWidth * 0.07 : box.align === "right" ? x + boxWidth * 0.93 : x + boxWidth / 2;
      const titleY = y + Math.max(10, (boxHeight - titleHeight - boxHeight * 0.2) / 2);
      context.fillStyle = template.dark ? "#f5f4ed" : "#18251b";
      lines.slice(0, 2).forEach((line, index) => context.fillText(line, textX, titleY + index * lineHeight, boxWidth * 0.86));
      context.direction = /[\u0600-\u06FF]/.test(cta) ? "rtl" : "ltr";
      context.fillStyle = template.dark ? "rgba(245,244,237,0.82)" : "rgba(24,37,27,0.72)";
      context.font = `600 ${Math.max(14, Math.round(width * 0.018))}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
      context.textBaseline = "bottom";
      const ctaX = box.align === "left" ? x + boxWidth * 0.07 : box.align === "right" ? x + boxWidth * 0.93 : x + boxWidth / 2;
      context.fillText(cta, ctaX, y + boxHeight * 0.91, boxWidth * 0.86);
      context.restore();
    }

    function drawCmsMarketingPremiumFooter(context, logo, template, width, height) {
      const x = width * 0.055;
      const y = height * 0.85;
      const panelWidth = width * 0.89;
      const panelHeight = height * 0.105;
      drawCmsMarketingGlassPanel(context, x, y, panelWidth, panelHeight, Math.max(18, width * 0.025), template.dark, 0.78);

      const logoBoxWidth = panelWidth * 0.27;
      const logoBoxHeight = panelHeight * 0.58;
      const scale = Math.min(logoBoxWidth / logo.naturalWidth, logoBoxHeight / logo.naturalHeight);
      const drawnWidth = logo.naturalWidth * scale;
      const drawnHeight = logo.naturalHeight * scale;
      context.save();
      context.filter = template.dark ? "grayscale(1) brightness(0) invert(1)" : "none";
      context.drawImage(logo, x + panelWidth * 0.045, y + (panelHeight - drawnHeight) / 2, drawnWidth, drawnHeight);
      context.restore();

      const contactX = x + panelWidth * 0.36;
      const contactWidth = panelWidth * 0.6;
      const fontSize = Math.max(15, Math.round(width * 0.018));
      context.save();
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.direction = "ltr";
      context.fillStyle = template.dark ? "#f4f4ed" : "#18251b";
      context.font = `700 ${fontSize}px "IBM Plex Sans", sans-serif`;
      context.fillText("WhatsApp  +01002779252", contactX, y + panelHeight * 0.39, contactWidth);
      context.fillStyle = template.dark ? "rgba(244,244,237,0.82)" : "rgba(24,37,27,0.76)";
      context.font = `600 ${fontSize}px "IBM Plex Sans", sans-serif`;
      context.fillText("Email  MKelwayzy@gmail.com", contactX, y + panelHeight * 0.69, contactWidth);
      context.restore();
    }

    function drawCmsMarketingPremiumTemplate(context, project, images, logo, width, height, cta, template) {
      const dark = template.dark;
      const background = context.createLinearGradient(0, 0, width, height);
      background.addColorStop(0, dark ? "#07100d" : "#f2f1e9");
      background.addColorStop(0.55, dark ? "#10221a" : "#e5ecdf");
      background.addColorStop(1, dark ? "#080d13" : "#f8f6ef");
      context.fillStyle = background;
      context.fillRect(0, 0, width, height);

      const glow = context.createRadialGradient(width * 0.5, height * 0.47, width * 0.04, width * 0.5, height * 0.47, height * 0.68);
      glow.addColorStop(0, `${template.accent}22`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      context.save();
      context.strokeStyle = dark ? `${template.accent}44` : `${template.accent}2e`;
      context.lineWidth = Math.max(1, width * 0.0015);
      context.beginPath();
      context.arc(width * 0.92, height * 0.12, width * 0.2, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(width * 0.08, height * 0.78, width * 0.14, 0, Math.PI * 2);
      context.stroke();
      context.restore();

      getCmsMarketingPhotoLayout(template.layout).forEach((box, index) => {
        drawCmsMarketingPremiumPhoto(context, images[index], box, index, template, width, height);
      });

      const title = project.titleEn || project.titleAr || "Featured project";
      drawCmsMarketingPremiumTitle(context, title, cta, template, getCmsMarketingTitleBox(template.title), width, height);
      drawCmsMarketingPremiumFooter(context, logo, template, width, height);
    }

    function drawCmsMarketingPolygonPath(context, points) {
      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
      context.closePath();
    }

    function getCmsMarketingInsetQuad(points, amount) {
      const center = points.reduce(
        (sum, point) => ({ x: sum.x + point.x / points.length, y: sum.y + point.y / points.length }),
        { x: 0, y: 0 }
      );
      return points.map((point) => ({
        x: point.x + (center.x - point.x) * amount,
        y: point.y + (center.y - point.y) * amount
      }));
    }

    function getCmsMarketingQuadPoint(points, x, y) {
      const [topLeft, topRight, bottomRight, bottomLeft] = points;
      return {
        x: topLeft.x * (1 - x) * (1 - y) + topRight.x * x * (1 - y) + bottomRight.x * x * y + bottomLeft.x * (1 - x) * y,
        y: topLeft.y * (1 - x) * (1 - y) + topRight.y * x * (1 - y) + bottomRight.y * x * y + bottomLeft.y * (1 - x) * y
      };
    }

    function createCmsMarketingPosterCard(image, dark) {
      const card = document.createElement("canvas");
      card.width = 360;
      card.height = 480;
      const context = card.getContext("2d");
      if (!context) throw new Error("Your browser could not prepare a project image card.");
      const radius = 14;
      context.fillStyle = dark ? "#e5e5e3" : "#f5f5f6";
      context.beginPath();
      context.roundRect(0, 0, card.width, card.height, radius);
      context.fill();
      context.save();
      context.beginPath();
      context.roundRect(5, 5, card.width - 10, card.height - 10, radius - 4);
      context.clip();
      const scale = Math.max(card.width / image.naturalWidth, card.height / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;
      context.drawImage(image, (card.width - imageWidth) / 2, (card.height - imageHeight) / 2, imageWidth, imageHeight);
      context.restore();
      return card;
    }

    function getCmsMarketingStageColors(dark) {
      return dark
        ? { background: "#333436", panel: "#414244", frame: "#151617", frameLight: "#515254", glass: "rgba(57,58,60,0.82)", text: "#f0f0ef", muted: "#d0d0ce", shadow: "rgba(0,0,0,0.35)" }
        : { background: "#eeedeb", panel: "#f5f4f2", frame: "#292a2c", frameLight: "#515254", glass: "rgba(255,255,255,0.72)", text: "#292a2c", muted: "#555658", shadow: "rgba(39,40,42,0.18)" };
    }

    function drawCmsMarketingCanvasBackground(context, width, height, dark) {
      const colors = getCmsMarketingStageColors(dark);
      context.fillStyle = colors.background;
      context.fillRect(0, 0, width, height);
      const glow = context.createRadialGradient(width * 0.5, height * 0.49, width * 0.04, width * 0.5, height * 0.49, height * 0.7);
      glow.addColorStop(0, dark ? "rgba(255,255,255,0.065)" : "rgba(255,255,255,0.75)");
      glow.addColorStop(1, dark ? "rgba(255,255,255,0)" : "rgba(255,255,255,0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);
    }

    function getCmsMarketingCardBoxes(layout, width, height) {
      const story = height > width * 1.5;
      const box = (x, y, cardWidth, rotation = 0) => ({
        x,
        y,
        w: cardWidth,
        h: cardWidth * width / height * (4 / 3),
        rotation
      });
      if (layout === "paired" || layout === "editorial") {
        const cardWidth = story ? 0.225 : 0.18;
        const cardHeight = cardWidth * width / height * (4 / 3);
        const gapY = story ? 0.018 : 0.02;
        const xPositions = layout === "paired" ? [0.17, 0.605] : [0.12, 0.67];
        return Array.from({ length: 6 }, (_, index) =>
          box(xPositions[index % 2], 0.205 + Math.floor(index / 2) * (cardHeight + gapY), cardWidth)
        );
      }

      const cardWidth = story ? 0.29 : 0.245;
      const cardHeight = cardWidth * width / height * (4 / 3);
      const gapY = story ? 0.025 : 0.025;
      const defaultX = story ? [0.055, 0.36, 0.665] : [0.07, 0.3775, 0.685];
      const gridTop = story ? 0.255 : 0.205;
      let positions = [];
      if (layout === "staggered") {
        positions = [
          [0.055, gridTop], [0.3775, gridTop + 0.02], [0.70, gridTop],
          [0.15, gridTop + cardHeight + gapY], [0.3775, gridTop + cardHeight + gapY + 0.02], [0.605, gridTop + cardHeight + gapY]
        ];
      } else {
        positions = Array.from({ length: 6 }, (_, index) => [
          defaultX[index % 3],
          gridTop + Math.floor(index / 3) * (cardHeight + gapY)
        ]);
      }
      if (layout === "triptych") {
        positions = [
          [0.055, gridTop], [0.3775, gridTop], [0.70, gridTop],
          [0.055, gridTop + cardHeight + gapY], [0.3775, gridTop + cardHeight + gapY], [0.70, gridTop + cardHeight + gapY]
        ];
      }
      return positions.map(([x, y]) => box(x, y, cardWidth));
    }

    function drawCmsMarketingFlatCards(context, images, template, width, height) {
      const colors = getCmsMarketingStageColors(template.dark);
      const boxes = getCmsMarketingCardBoxes(template.layout, width, height);
      const panelTop = height * (height > width * 1.5 ? 0.185 : 0.17);
      const panelBottom = height * (height > width * 1.5 ? 0.825 : 0.82);
      context.save();
      context.shadowColor = colors.shadow;
      context.shadowBlur = width * 0.026;
      context.shadowOffsetY = height * 0.012;
      context.fillStyle = colors.panel;
      context.beginPath();
      context.roundRect(width * 0.035, panelTop, width * 0.93, panelBottom - panelTop, width * 0.035);
      context.fill();
      context.restore();

      boxes.forEach((box, index) => {
        const card = createCmsMarketingPosterCard(images[index], template.dark);
        const x = box.x * width;
        const y = box.y * height;
        const cardWidth = box.w * width;
        const cardHeight = box.h * height;
        context.save();
        context.translate(x + cardWidth / 2, y + cardHeight / 2);
        context.rotate(box.rotation || 0);
        context.shadowColor = colors.shadow;
        context.shadowBlur = width * 0.018;
        context.shadowOffsetY = height * 0.009;
        context.drawImage(card, -cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight);
        context.restore();
      });
    }

    function getCmsMarketingScreenQuad(scene, width, height) {
      if (scene === "phone") {
        const phoneWidth = width * 0.48;
        const phoneHeight = height * 0.56;
        const x = (width - phoneWidth) / 2;
        const y = height * 0.205;
        return [
          { x, y }, { x: x + phoneWidth, y: y + height * 0.015 },
          { x: x + phoneWidth * 0.985, y: y + phoneHeight }, { x: x + width * 0.015, y: y + phoneHeight - height * 0.012 }
        ];
      }
      if (scene === "tablet" || scene === "tablet-tall") {
        const tabletWidth = scene === "tablet-tall" ? width * 0.60 : width * 0.84;
        const tabletHeight = height * (scene === "tablet-tall" ? 0.59 : 0.52);
        const x = (width - tabletWidth) / 2;
        const y = height * 0.21;
        return [
          { x: x + width * 0.012, y }, { x: x + tabletWidth, y: y + height * 0.008 },
          { x: x + tabletWidth - width * 0.01, y: y + tabletHeight }, { x, y: y + tabletHeight - height * 0.012 }
        ];
      }
      const x = width * 0.07;
      const y = height * 0.205;
      const screenWidth = width * 0.86;
      const screenHeight = height * (height > width * 1.5 ? 0.54 : 0.52);
      if (scene === "monitor-left" || scene === "laptop-left") {
        return [
          { x: x + width * 0.055, y: y + height * 0.025 }, { x: x + screenWidth, y },
          { x: x + screenWidth - width * 0.055, y: y + screenHeight }, { x, y: y + screenHeight - height * 0.025 }
        ];
      }
      if (scene === "monitor-right" || scene === "laptop-right") {
        return [
          { x, y }, { x: x + screenWidth - width * 0.055, y: y + height * 0.025 },
          { x: x + screenWidth, y: y + screenHeight - height * 0.025 }, { x: x + width * 0.055, y: y + screenHeight }
        ];
      }
      return [
        { x, y }, { x: x + screenWidth, y },
        { x: x + screenWidth, y: y + screenHeight }, { x, y: y + screenHeight }
      ];
    }

    function drawCmsMarketingScreenMockup(context, images, template, width, height) {
      const colors = getCmsMarketingStageColors(template.dark);
      const outer = getCmsMarketingScreenQuad(template.scene, width, height);
      context.save();
      context.shadowColor = colors.shadow;
      context.shadowBlur = width * 0.035;
      context.shadowOffsetY = height * 0.014;
      drawCmsMarketingPolygonPath(context, outer);
      context.fillStyle = colors.frame;
      context.fill();
      context.restore();

      const inner = getCmsMarketingInsetQuad(outer, template.scene === "phone" ? 0.055 : 0.025);
      drawCmsMarketingPolygonPath(context, inner);
      context.fillStyle = "#e7e6e4";
      context.fill();
      if (template.scene === "phone") {
        const topCenter = getCmsMarketingQuadPoint(inner, 0.5, 0.035);
        context.fillStyle = colors.frame;
        context.beginPath();
        context.roundRect(topCenter.x - width * 0.035, topCenter.y - height * 0.004, width * 0.07, height * 0.008, height * 0.004);
        context.fill();
      }

      const screenBounds = {
        width: Math.hypot(inner[1].x - inner[0].x, inner[1].y - inner[0].y),
        height: Math.hypot(inner[3].x - inner[0].x, inner[3].y - inner[0].y)
      };
      let cardWidth;
      let columns = 3;
      let rows = 2;
      if (template.scene === "phone") {
        columns = 2;
        rows = 3;
        cardWidth = Math.min(screenBounds.width * 0.34, screenBounds.height * 0.155);
      } else {
        cardWidth = Math.min(screenBounds.width * 0.275, screenBounds.height * 0.295);
      }
      const cardHeight = cardWidth * 4 / 3;
      const horizontalGap = (screenBounds.width - columns * cardWidth) / (columns + 1);
      const verticalGap = (screenBounds.height - rows * cardHeight) / (rows + 1);
      images.forEach((image, index) => {
        const card = createCmsMarketingPosterCard(image, template.dark);
        const column = index % columns;
        const row = Math.floor(index / columns);
        const left = horizontalGap + column * (cardWidth + horizontalGap);
        const top = verticalGap + row * (cardHeight + verticalGap);
        const cardPoints = [
          getCmsMarketingQuadPoint(inner, left / screenBounds.width, top / screenBounds.height),
          getCmsMarketingQuadPoint(inner, (left + cardWidth) / screenBounds.width, top / screenBounds.height),
          getCmsMarketingQuadPoint(inner, (left + cardWidth) / screenBounds.width, (top + cardHeight) / screenBounds.height),
          getCmsMarketingQuadPoint(inner, left / screenBounds.width, (top + cardHeight) / screenBounds.height)
        ];
        context.save();
        context.shadowColor = colors.shadow;
        context.shadowBlur = width * 0.006;
        drawCmsMarketingWarpedImage(context, card, cardPoints);
        context.restore();
      });

      const centerX = outer.reduce((sum, point) => sum + point.x, 0) / outer.length;
      const bottomY = Math.max(...outer.map((point) => point.y));
      if (template.scene.startsWith("laptop")) {
        const baseWidth = width * 0.9;
        const baseY = bottomY + height * 0.018;
        drawCmsMarketingPolygonPath(context, [
          { x: centerX - baseWidth * 0.47, y: baseY },
          { x: centerX + baseWidth * 0.47, y: baseY },
          { x: centerX + baseWidth * 0.5, y: baseY + height * 0.035 },
          { x: centerX - baseWidth * 0.5, y: baseY + height * 0.035 }
        ]);
        context.fillStyle = colors.frameLight;
        context.fill();
        context.save();
        context.fillStyle = colors.frame;
        const keyRows = 4;
        const keyColumns = 28;
        const keyWidth = width * 0.012;
        const keyGap = width * 0.007;
        const keyHeight = height * 0.003;
        const keyboardWidth = keyColumns * keyWidth + (keyColumns - 1) * keyGap;
        const keyboardLeft = centerX - keyboardWidth / 2;
        for (let row = 0; row < keyRows; row += 1) {
          for (let column = 0; column < keyColumns; column += 1) {
            context.beginPath();
            context.roundRect(
              keyboardLeft + column * (keyWidth + keyGap),
              baseY + height * 0.005 + row * height * 0.006,
              keyWidth,
              keyHeight,
              keyHeight / 3
            );
            context.fill();
          }
        }
        context.strokeStyle = colors.frame;
        context.lineWidth = Math.max(1, width * 0.001);
        context.beginPath();
        context.roundRect(centerX - width * 0.09, baseY + height * 0.031, width * 0.18, height * 0.002, height * 0.001);
        context.stroke();
        context.restore();
      } else if (template.scene.startsWith("monitor")) {
        const standTop = bottomY;
        const standBottom = Math.min(height * 0.82, standTop + height * 0.075);
        drawCmsMarketingPolygonPath(context, [
          { x: centerX - width * 0.075, y: standTop },
          { x: centerX + width * 0.075, y: standTop },
          { x: centerX + width * 0.045, y: standBottom },
          { x: centerX - width * 0.045, y: standBottom }
        ]);
        context.fillStyle = colors.frameLight;
        context.fill();
        context.beginPath();
        context.roundRect(centerX - width * 0.2, standBottom, width * 0.4, height * 0.018, height * 0.009);
        context.fill();
      }
    }

    function drawCmsMarketingBrandHeader(context, project, template, width, height) {
      const colors = getCmsMarketingStageColors(template.dark);
      const title = project.titleEn || project.titleAr || "Project";
      const isArabic = /[\u0600-\u06FF]/.test(title);
      const padding = width * 0.075;
      let fontSize = Math.round(width * 0.075);
      const maxWidth = width - padding * 2;
      context.save();
      let lines;
      do {
        context.font = `700 ${fontSize}px "IBM Plex Sans", "IBM Plex Sans Arabic", sans-serif`;
        lines = getCmsMarketingLines(context, title, maxWidth);
        if (lines.length > 2) fontSize -= 2;
      } while (lines.length > 2 && fontSize > width * 0.042);
      context.fillStyle = colors.text;
      context.textAlign = isArabic ? "right" : "left";
      context.direction = isArabic ? "rtl" : "ltr";
      context.textBaseline = "top";
      const lineHeight = fontSize * 1.04;
      lines.slice(0, 2).forEach((line, index) => {
        context.fillText(line, isArabic ? width - padding : padding, height * 0.055 + index * lineHeight, maxWidth);
      });
      context.restore();
    }

    function drawCmsMarketingBrandFooter(context, logo, template, width, height) {
      const colors = getCmsMarketingStageColors(template.dark);
      const x = width * 0.065;
      const y = height * 0.86;
      const panelWidth = width * 0.87;
      const panelHeight = height * 0.095;
      const radius = width * 0.028;

      drawCmsMarketingGlassPanel(context, x, y, panelWidth, panelHeight, radius, template.dark, 0.7);

      const logoBoxWidth = panelWidth * 0.25;
      const logoBoxHeight = panelHeight * 0.52;
      const logoScale = Math.min(logoBoxWidth / logo.naturalWidth, logoBoxHeight / logo.naturalHeight);
      const logoWidth = logo.naturalWidth * logoScale;
      const logoHeight = logo.naturalHeight * logoScale;
      context.save();
      context.filter = template.dark ? "grayscale(1) brightness(0) invert(1)" : "grayscale(1) brightness(0.22)";
      context.drawImage(logo, x + panelWidth * 0.045, y + (panelHeight - logoHeight) / 2, logoWidth, logoHeight);
      context.restore();

      const contactX = x + panelWidth * 0.33;
      const contactWidth = panelWidth * 0.62;
      const fontSize = Math.max(15, Math.round(width * 0.017));
      context.save();
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.direction = "ltr";
      context.fillStyle = colors.text;
      context.font = `600 ${fontSize}px "IBM Plex Sans", sans-serif`;
      context.fillText("WhatsApp  +01002779252", contactX, y + panelHeight * 0.37, contactWidth);
      context.fillStyle = colors.muted;
      context.font = `500 ${fontSize}px "IBM Plex Sans", sans-serif`;
      context.fillText("Email  MKelwayzy@gmail.com", contactX, y + panelHeight * 0.68, contactWidth);
      context.restore();
    }

    function drawCmsMarketingReferenceTemplate(context, project, images, logo, width, height, template) {
      drawCmsMarketingCanvasBackground(context, width, height, template.dark);
      drawCmsMarketingBrandHeader(context, project, template, width, height);
      if (template.scene === "wall") {
        drawCmsMarketingFlatCards(context, images, template, width, height);
      } else {
        drawCmsMarketingScreenMockup(context, images, template, width, height);
      }
      drawCmsMarketingBrandFooter(context, logo, template, width, height);
    }

    async function renderCmsMarketingPreview() {
      const canvas = document.getElementById("cmsMarketingCanvas");
      const status = document.getElementById("cmsMarketingStatus");
      const downloadButton = document.getElementById("cmsMarketingDownloadBtn");
      const dimensions = document.getElementById("cmsMarketingDimensions");
      if (!canvas) return;
      const format = CMS_MARKETING_FORMATS[cmsMarketingFormat];
      const renderVersion = ++cmsMarketingRenderVersion;
      if (!CMS_MARKETING_TEMPLATES.length) {
        canvas.width = format.width;
        canvas.height = format.height;
        canvas.getContext("2d")?.clearRect(0, 0, format.width, format.height);
        if (dimensions) dimensions.textContent = format.label;
        if (status) {
          status.textContent = "تمت إزالة جميع القوالب. لن تتوفر المعاينة أو التنزيل حتى إضافة قوالب جديدة.";
          status.classList.remove("hidden");
        }
        if (downloadButton) downloadButton.disabled = true;
        return;
      }
      const project = portfolioProjects.find((item) => item.id === cmsMarketingProjectId) || portfolioProjects[0];
      if (!project) {
        canvas.width = format.width;
        canvas.height = format.height;
        canvas.getContext("2d")?.clearRect(0, 0, format.width, format.height);
        if (status) {
          status.textContent = "Publish a project before creating a social media design.";
          status.classList.remove("hidden");
        }
        if (downloadButton) downloadButton.disabled = true;
        return;
      }

      if (downloadButton) downloadButton.disabled = true;
      if (status) status.classList.add("hidden");
      if (dimensions) dimensions.textContent = format.label;
      canvas.width = format.width;
      canvas.height = format.height;

      try {
        if (document.fonts?.ready) await document.fonts.ready;
        const imageSources = getCmsMarketingImageSources(project);
        if (!imageSources.length) throw new Error("This project does not have any marketing images.");
        const [logo, ...loadedImages] = await Promise.all([
          loadCmsMarketingImage(getCmsMarketingLogoSource()),
          ...imageSources.map(loadCmsMarketingImage)
        ]);
        if (renderVersion !== cmsMarketingRenderVersion) return;

        const context = canvas.getContext("2d");
        if (!context) throw new Error("Your browser could not prepare the image canvas.");
        const images = Array.from({ length: 6 }, (_, index) => loadedImages[index % loadedImages.length]);
        const { width, height } = format;
        const template = CMS_MARKETING_TEMPLATES.find((item) => item.id === cmsMarketingTemplate) || CMS_MARKETING_TEMPLATES[0];
        drawCmsMarketingReferenceTemplate(context, project, images, logo, width, height, template);
        if (downloadButton) downloadButton.disabled = false;
      } catch (error) {
        if (renderVersion !== cmsMarketingRenderVersion) return;
        console.error("Unable to render the social media design.", error);
        if (status) {
          status.textContent = `Preview unavailable: ${error.message || "The project image or logo could not be loaded."}`;
          status.classList.remove("hidden");
        }
        if (downloadButton) downloadButton.disabled = true;
      }
    }

    // ==================== SMART COOKIE & VISITOR INTEREST ENGINE ====================
    const COOKIE_KEY = "mk_studio_visitor_prefs";
    let visitorCookieState = {
      consent: false,
      dismissed: false,
      selectedInterest: null, // "3D" | "Branding" | "Social" | "UI"
      scores: { "3D": 0, "Branding": 0, "Social": 0, "UI": 0 },
      viewedIds: []
    };

    function setBrowserCookie(name, valueObj, days = 90) {
      try {
        const expires = new Date(Date.now() + days * 864e5).toUTCString();
        const encoded = encodeURIComponent(JSON.stringify(valueObj));
        document.cookie = `${name}=${encoded}; expires=${expires}; path=/; SameSite=Lax`;
        localStorage.setItem(name, JSON.stringify(valueObj));
      } catch (e) {}
    }

    function getBrowserCookie(name) {
      try {
        const match = document.cookie.split("; ").find((row) => row.startsWith(name + "="));
        if (match) {
          return JSON.parse(decodeURIComponent(match.split("=")[1]));
        }
        const ls = localStorage.getItem(name);
        return ls ? JSON.parse(ls) : null;
      } catch (e) {
        return null;
      }
    }

    function getDominantInterest() {
      if (visitorCookieState.selectedInterest) return visitorCookieState.selectedInterest;
      const entries = Object.entries(visitorCookieState.scores || {});
      entries.sort((a, b) => b[1] - a[1]);
      return entries[0] && entries[0][1] > 0 ? entries[0][0] : null;
    }

    function getInterestDisplayName(interestKey, isAr) {
      const map = {
        "3D": isAr ? "تصميم 3D والـ CGI" : "3D & CGI Visuals",
        "Branding": isAr ? "الهويات البصرية" : "Brand Identity",
        "Social": isAr ? "حملات السوشيال ميديا" : "Social Campaigns",
        "UI": isAr ? "واجهات UI والتطبيقات" : "UI & Digital Design"
      };
      return map[interestKey] || (isAr ? "مقترح لك" : "For You");
    }

    function getProjectMatchScore(proj) {
      const dominant = getDominantInterest();
      if (!dominant) return 0;
      const hay = `${proj.categoryEn} ${proj.titleEn} ${proj.deliverablesEn}`.toLowerCase();
      if (dominant === "3D" && (hay.includes("3d") || hay.includes("cgi") || hay.includes("exhibition"))) return 10;
      if (dominant === "Branding" && (hay.includes("brand") || hay.includes("logo"))) return 10;
      if (dominant === "Social" && (hay.includes("social") || hay.includes("campaign"))) return 10;
      if (dominant === "UI" && (hay.includes("ui") || hay.includes("app") || hay.includes("interface"))) return 10;
      return 0;
    }

    function trackVisitorProjectInterest(proj) {
      if (!proj) return;
      if (!visitorCookieState.viewedIds.includes(proj.id)) {
        visitorCookieState.viewedIds.push(proj.id);
      }
      const hay = `${proj.categoryEn} ${proj.titleEn}`.toLowerCase();
      if (hay.includes("3d") || hay.includes("cgi")) visitorCookieState.scores["3D"] += 2;
      if (hay.includes("brand") || hay.includes("logo")) visitorCookieState.scores["Branding"] += 2;
      if (hay.includes("social")) visitorCookieState.scores["Social"] += 2;
      if (hay.includes("ui")) visitorCookieState.scores["UI"] += 2;

      if (visitorCookieState.consent) {
        setBrowserCookie(COOKIE_KEY, visitorCookieState);
      }
      updateCookieUI();
    }

    function selectVisitorInterest(interestKey) {
      visitorCookieState.consent = true;
      visitorCookieState.selectedInterest = interestKey;
      visitorCookieState.scores[interestKey] = (visitorCookieState.scores[interestKey] || 0) + 5;
      setBrowserCookie(COOKIE_KEY, visitorCookieState);

      // Focus panoramic carousel onto best-matching project
      const bestIdx = portfolioProjects.findIndex((p) => getProjectMatchScore(p) > 0);
      if (bestIdx !== -1) {
        targetIndex = bestIdx;
      }

      buildCarouselCards();
      updateCookieUI();
    }

    function acceptAllSmartCookies() {
      visitorCookieState.consent = true;
      visitorCookieState.dismissed = true;
      setBrowserCookie(COOKIE_KEY, visitorCookieState);
      updateCookieUI();
    }

    function updateCookieUI() {
      const isAr = currentLang === "ar";
      const card = document.getElementById("cookiePreferenceCard");
      const cardTitle = document.getElementById("cookieCardTitle");
      const cardSub = document.getElementById("cookieCardSub");
      const hintEl = document.getElementById("cookieDetectedHint");
      const acceptBtn = document.getElementById("acceptCookiesBtn");
      const heroTag = document.getElementById("heroStudioTag");

      const dominant = getDominantInterest();

      if (cardTitle) cardTitle.textContent = isAr ? "كوكيز التخصيص الذكي" : "Smart Personalization Cookies";
      if (cardSub) {
        cardSub.textContent = isAr
          ? "اختر مجال اهتمامك لنقترح لك المشاريع والتصاميم الأنسب لذوقك تلقائياً."
          : "Select your creative interest so we tailor recommended works for you.";
      }
      if (acceptBtn) acceptBtn.textContent = isAr ? "موافق" : "Accept & Save";
      if (hintEl) {
        hintEl.textContent = dominant
          ? (isAr ? `اهتمامك: ${getInterestDisplayName(dominant, true)}` : `Interest: ${getInterestDisplayName(dominant, false)}`)
          : (isAr ? "تظهر هذه الرسالة عند زيارتك الأولى فقط" : "Shown on your first visit only");
      }

      // Highlight selected interest chip
      document.querySelectorAll(".interest-chip").forEach((chip) => {
        const key = chip.getAttribute("data-interest");
        const labels = {
          "3D": isAr ? "تصميم 3D و CGI" : "3D & CGI",
          "Branding": isAr ? "هويات بصرية" : "Branding",
          "Social": isAr ? "سوشيال ميديا" : "Social Media",
          "UI": isAr ? "واجهات UI" : "UI / Digital"
        };
        if (labels[key]) chip.textContent = labels[key];

        if (visitorCookieState.selectedInterest === key) {
          chip.classList.add("bg-[#111214]", "text-white", "border-[#111214]");
          chip.classList.remove("bg-white/80", "text-[#111214]", "border-white");
        } else {
          chip.classList.remove("bg-[#111214]", "text-white", "border-[#111214]");
          chip.classList.add("bg-white/80", "text-[#111214]", "border-white");
        }
      });

      if (heroTag && dominant) {
        heroTag.textContent = isAr
          ? `مقترح خصيصاً لاهتمامك بـ ${getInterestDisplayName(dominant, true)}`
          : `Curated For Your Interest in ${getInterestDisplayName(dominant, false)}`;
      } else if (heroTag) {
        heroTag.textContent = isAr ? cmsConfig.studioTagAr : cmsConfig.studioTagEn;
      }

      // Show ONLY on first visit (until user accepts or dismisses it)
      if (card) {
        const hasSeenPrompt = visitorCookieState.consent || visitorCookieState.dismissed;
        if (hasSeenPrompt) {
          card.classList.add("hidden");
        } else {
          card.classList.remove("hidden");
        }
      }
    }

    // ==================== PORTFOLIO CONTENT DATA ====================
    let experienceData = [
      {
        company: "P.Team & To Vision",
        roleEn: "Senior 3D & Exhibition Designer",
        roleAr: "مصمم معارض ومنتجات 3D أول",
        locationEn: "Saudi Arabia",
        locationAr: "المملكة العربية السعودية",
        countryCode: "KSA",
        period: "2024 – 2026",
        summaryEn: "Leading 3D product modeling, Saudi Founding Day corporate gifts, and modular Ramadan wayfinding structures for Kidana.",
        summaryAr: "قيادة نمذجة المنتجات ثلاثية الأبعاد وتوزيعات يوم التأسيس السعودي وتصاميم اللوحات الإرشادية الرمضانية لشركة كدانة."
      },
      {
        company: "Silvage Medical Co.",
        roleEn: "Lead Brand Identity Designer",
        roleAr: "مصمم هوية بصرية رئيسي",
        locationEn: "Riyadh, KSA",
        locationAr: "الرياض، السعودية",
        countryCode: "KSA",
        period: "2024 – 2025",
        summaryEn: "Architected the complete clinical brand system, packaging guidelines, and digital identity for the Saudi healthcare sector.",
        summaryAr: "بناء نظام الهوية البصرية الكامل وأدلة التغليف والهوية الرقمية لقطاع الرعاية الصحية في المملكة العربية السعودية."
      },
      {
        company: "Al Hazmi Real Estate",
        roleEn: "3D Architectural & Brand Visualizer",
        roleAr: "مصمم هوية وإظهار معماري 3D",
        locationEn: "Saudi Arabia",
        locationAr: "المملكة العربية السعودية",
        countryCode: "KSA",
        period: "2023 – 2024",
        summaryEn: "Created corporate monogram branding and photorealistic 3D exterior architectural renders for residential developments.",
        summaryAr: "تصميم الهوية المؤسسية والريندر المعماري ثلاثي الأبعاد الواقعي للمشاريع السكنية والتطوير العقاري."
      },
      {
        company: "Hempel Paints (Obhour)",
        roleEn: "3D Product & Campaign Designer",
        roleAr: "مصمم منتجات 3D وحملات إعلانية",
        locationEn: "Jeddah, KSA",
        locationAr: "جدة، السعودية",
        countryCode: "KSA",
        period: "2023",
        summaryEn: "Produced PBR 3D paint product renders and digital promotional campaigns for Contex and Casa Rustica coatings.",
        summaryAr: "إنتاج ريندر ثلاثي الأبعاد لعبوات الدهانات وحملات ترويجية رقمية لمنتجات كونتكس وكازا رستيكا."
      },
      {
        company: "Al-Riyadh Creative Hub",
        roleEn: "Senior Visual & Social Designer",
        roleAr: "مصمم بصري وسوشيال ميديا أول",
        locationEn: "Riyadh, KSA",
        locationAr: "الرياض، السعودية",
        countryCode: "KSA",
        period: "2022 – 2023",
        summaryEn: "Directed visual campaigns, typography systems, and social media branding for Gulf F&B and retail enterprises.",
        summaryAr: "إدارة الحملات البصرية وأنظمة الخطوط وهويات التواصل الاجتماعي لشركات الأغذية والتجزئة في الخليج."
      },
      {
        company: "Gulf Vision Advertising",
        roleEn: "Outdoor CGI & Print Designer",
        roleAr: "مصمم CGI وإعلانات خارجية",
        locationEn: "Dammam, KSA",
        locationAr: "الدمام، السعودية",
        countryCode: "KSA",
        period: "2021 – 2022",
        summaryEn: "Designed large-format outdoor billboards, exhibition booths, and 3D mockups for commercial launches.",
        summaryAr: "تصميم لوحات الطرق الإعلانية الضخمة وأجنحة المعارض والنماذج ثلاثية الأبعاد للإطلاقات التجارية."
      },
      {
        company: "Mansoura Downtown & Eskan",
        roleEn: "Senior Brand & CGI Designer",
        roleAr: "مصمم هويات ودمج CGI أول",
        locationEn: "Mansoura, Egypt",
        locationAr: "المنصورة، مصر",
        countryCode: "Egypt",
        period: "2023 – 2025",
        summaryEn: "Developed brand identity, aqua park launch campaigns, and photorealistic 3D CGI tower wraps for City Center & Al Badry Towers.",
        summaryAr: "تطوير الهوية البصرية وحملات إطلاق الأكوا بارك ودمج إعلانات الأبراج بتقنية 3D CGI لسيتي سنتر وأبراج البدري."
      },
      {
        company: "Al Amal Real Estate & Medical Clinics",
        roleEn: "UI & Healthcare Campaign Designer",
        roleAr: "مصمم واجهات UI وحملات طبية",
        locationEn: "Egypt",
        locationAr: "مصر",
        countryCode: "Egypt",
        period: "2022 – 2024",
        summaryEn: "Designed mobile real estate app interfaces and specialized medical awareness campaigns for Dr. Mahmoud Fertility Clinic.",
        summaryAr: "تصميم واجهات تطبيقات العقارات والحملات الطبية التوعوية المتخصصة لعيادة د. محمود للحقن المجهري."
      },
      {
        company: "Perfect Sport Club",
        roleEn: "Brand Identity & Sports Designer",
        roleAr: "مصمم هويات وحملات رياضية",
        locationEn: "Talkha, Egypt",
        locationAr: "طلخا، مصر",
        countryCode: "Egypt",
        period: "2020 – 2022",
        summaryEn: "Led full club rebranding and dynamic promotional campaigns across gymnastics, judo, and squash academies.",
        summaryAr: "قيادة إعادة بناء الهوية البصرية للنادي وتصميم الحملات الترويجية لأكاديميات الجمباز والجودو والسكواش."
      }
    ];

    let softwareList = [
      { code: "Ps", name: "Adobe Photoshop", level: 96, roleEn: "Compositing, Retouching & Key Visuals", roleAr: "الدمج الاحترافي والمعالجة البصرية" },
      { code: "Ai", name: "Adobe Illustrator", level: 95, roleEn: "Brand Identity, Logos & Vector Systems", roleAr: "الهويات البصرية والشعارات والفيكتور" },
      { code: "Bl", name: "Blender 3D", level: 92, roleEn: "3D Modeling, Product Renders & CGI", roleAr: "النمذجة ثلاثية الأبعاد والريندر والـ CGI" },
      { code: "Sp", name: "Adobe Substance 3D", level: 88, roleEn: "PBR Materials, Textures & Packaging", roleAr: "الخامات الواقعية والتغليف ثلاثي الأبعاد" },
      { code: "Ae", name: "Adobe After Effects", level: 85, roleEn: "Motion Graphics & CGI Tracking", roleAr: "الموشن جرافيك وتتبع الكاميرا" },
      { code: "Fg", name: "Figma & AI Tools", level: 86, roleEn: "UI Design & Generative Workflows", roleAr: "تصميم الواجهات وأدوات الذكاء الاصطناعي" }
    ];

    let educationData = {
      degreeEn: "Bachelor's Degree in Specific Education — Art & Design",
      degreeAr: "بكالوريوس التربية النوعية — قسم التربية الفنية والتصميم",
      universityEn: "Mansoura University, Egypt",
      universityAr: "جامعة المنصورة، جمهورية مصر العربية",
      period: "2016 – 2020"
    };

    let expertiseTags = [
      { en: "Brand Identity Systems", ar: "أنظمة الهوية البصرية" },
      { en: "3D Product Modeling", ar: "نمذجة المنتجات 3D" },
      { en: "Outdoor CGI & VFX", ar: "دمج إعلانات الشوارع CGI" },
      { en: "Packaging & Mockups", ar: "تصميم العبوات والتغليف" },
      { en: "Exhibition & Booth 3D", ar: "تصميم المعارض والبوثات" },
      { en: "Social Media Campaigns", ar: "حملات السوشيال ميديا" },
      { en: "UI/UX Visual Design", ar: "تصميم واجهات المستخدم" },
      { en: "Typography & Print", ar: "التايبوجرافي والمطبوعات" }
    ];

    let resumeStats = [
      { value: "+06", labelEn: "Years of Experience", labelAr: "سنوات الخبرة العملية", subEn: "KSA & Egypt Markets", subAr: "السوق السعودي والمصري", icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>` },
      { value: "+180", labelEn: "Projects & Identities", labelAr: "مشروع وهوية بصرية", subEn: "2D, 3D & CGI Visuals", subAr: "تصميم 2D و 3D و CGI", icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>` },
      { value: "+09", labelEn: "Agencies & Brands", labelAr: "شركات ووكالات كبرى", subEn: "Creative Direction", subAr: "قيادة وتنفيذ إبداعي", icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>` },
      { value: "95%", labelEn: "Visual Craft Precision", labelAr: "دقة الإخراج البصري", subEn: "Photoshop & Blender Mastery", subAr: "إتقان Photoshop و Blender", icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>` }
    ];

    let partnerStats = [
      { value: "+09", labelEn: "Strategic Success Partners", labelAr: "شركاء نجاح استراتيجيين", subEn: "Leading Regional Brands", subAr: "علامات تجارية رائدة" },
      { value: "05", labelEn: "Diverse Industry Sectors", labelAr: "قطاعات اقتصادية متنوعة", subEn: "Industrial, F&B, Logistics, Spa", subAr: "صناعي، غذائي، لوجستي، عناية" },
      { value: "+25", labelEn: "Years Partner Heritage", labelAr: "عاماً من عراقة الشركاء", subEn: "Established Gulf Enterprises", subAr: "مؤسسات راسخة في الخليج" },
      { value: "100%", labelEn: "Brand Consistency", labelAr: "تطابق الهوية البصرية", subEn: "Tailored Visual Systems", subAr: "حلول مصممة خصيصاً" }
    ];

    let partnerSectors = [
      { key: "enterprise", en: "Enterprise & Industry", ar: "المؤسسات والصناعة" },
      { key: "fnb", en: "Food & Hospitality", ar: "الأغذية والضيافة" },
      { key: "wellness", en: "Beauty & Wellness", ar: "الجمال والعناية" },
      { key: "logistics", en: "Logistics & Delivery", ar: "التوصيل واللوجستيات" },
      { key: "advertising", en: "Advertising & Events", ar: "الدعاية والمعارض" }
    ];

    let aboutStats = [
      { value: "+06", labelEn: "Years of Craft", labelAr: "سنوات من الإبداع", subEn: "Continuous Market Mastery", subAr: "خبرة متواصلة في السوق" },
      { value: "2D+3D", labelEn: "Dual Specialization", labelAr: "تخصص مزدوج متكامل", subEn: "Brand Systems & 3D CGI", subAr: "هويات بصرية ونمذجة 3D" },
      { value: "02", labelEn: "Regional Markets", labelAr: "أسواق إقليمية رئيسية", subEn: "Saudi Arabia & Egypt", subAr: "السعودية ومصر" },
      { value: "100%", labelEn: "Delivery Commitment", labelAr: "التزام بالجودة والتسليم", subEn: "Attention to Detail", subAr: "دقة التفاصيل والابتكار" }
    ];

    let aboutPillars = [
      {
        titleEn: "Strategic Brand Identity",
        titleAr: "بناء الهويات البصرية الاستراتيجية",
        descEn: "Crafting memorable logos, packaging, and cohesive visual systems tailored to position brands distinctly in competitive markets.",
        descAr: "تصميم شعارات وأنظمة هوية بصرية متكاملة وتغليف احترافي يمنح العلامات التجارية حضوراً قوياً ومتميزاً في الأسواق التنافسية.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`
      },
      {
        titleEn: "Photorealistic 3D & CGI",
        titleAr: "الواقعية الفائقة في الـ 3D والـ CGI",
        descEn: "Specializing in 3D product modeling, studio lighting, architectural visualization, and outdoor CGI billboard integration using Blender & Substance.",
        descAr: "التخصص في نمذجة المنتجات ثلاثية الأبعاد وإضاءة الاستوديو ودمج إعلانات الشوارع بتقنية CGI باستخدام Blender و Substance.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
      },
      {
        titleEn: "AI-Enhanced Creative Workflow",
        titleAr: "التكامل التقني والذكاء الاصطناعي",
        descEn: "Combining traditional design principles with modern AI generative tools, Runway, and motion graphics to accelerate visual storytelling.",
        descAr: "دمج قواعد التصميم الأكاديمية مع أدوات الذكاء الاصطناعي التوليدي والموشن جرافيك لتقديم حلول بصرية مبتكرة وسريعة التنفيذ.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
      }
    ];

    let aboutTags = [
      { value: "BRANDING" },
      { value: "3D_DESIGN" },
      { value: "3D_PRODUCT" },
      { value: "PRINT_DESIGN" },
      { value: "MOTION_GRAPHIC" }
    ];

    let partnersData = [
      {
        name: "Kidana Development",
        sectorKey: "enterprise",
        sectorLabelEn: "Urban & Holy Sites Development",
        sectorLabelAr: "التطوير الحضري والمشاعر المقدسة",
        badgeEn: "KSA Enterprise",
        badgeAr: "مؤسسة سعودية",
        countryEn: "Makkah, Saudi Arabia",
        countryAr: "مكة المكرمة، السعودية",
        descEn: "Designed modular Ramadan wayfinding structures and 3D environmental signage concepts.",
        descAr: "تصميم قوالب اللوحات الإرشادية الرمضانية والهوية البيئية ثلاثية الأبعاد.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg>`
      },
      {
        name: "Hempel Coatings",
        sectorKey: "enterprise",
        sectorLabelEn: "Industrial & Decorative Paints",
        sectorLabelAr: "الدهانات الصناعية والديكورية",
        badgeEn: "Global Brand",
        badgeAr: "علامة عالمية",
        countryEn: "Jeddah, Saudi Arabia",
        countryAr: "جدة، السعودية",
        descEn: "3D product packaging visualization and digital campaigns for protective and decorative lines.",
        descAr: "إظهار ثلاثي الأبعاد لعبوات الدهانات وحملات رقمية لخطوط الحماية والديكور.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
      },
      {
        name: "Silvage Medical",
        sectorKey: "wellness",
        sectorLabelEn: "Medical & Healthcare Supplies",
        sectorLabelAr: "المستلزمات الطبية والرعاية الصحية",
        badgeEn: "Healthcare",
        badgeAr: "قطاع طبي",
        countryEn: "Riyadh, Saudi Arabia",
        countryAr: "الرياض، السعودية",
        descEn: "Full corporate visual identity, clinical stationery, and product branding guidelines.",
        descAr: "تصميم الهوية البصرية الكاملة والمطبوعات الطبية ودليل استخدام العلامة.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`
      },
      {
        name: "Al Hazmi Real Estate",
        sectorKey: "enterprise",
        sectorLabelEn: "Real Estate & Property Development",
        sectorLabelAr: "التطوير والاستثمار العقاري",
        badgeEn: "Real Estate",
        badgeAr: "تطوير عقاري",
        countryEn: "Saudi Arabia",
        countryAr: "المملكة العربية السعودية",
        descEn: "Corporate brand identity and photorealistic 3D architectural exterior visualizations.",
        descAr: "تصميم الهوية المؤسسية والإظهار المعماري الخارجي ثلاثي الأبعاد.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="16" y2="14"/></svg>`
      },
      {
        name: "P.Team & To Vision",
        sectorKey: "advertising",
        sectorLabelEn: "Events, Exhibitions & Branding",
        sectorLabelAr: "المعارض والفعاليات والهويات",
        badgeEn: "Agency Partner",
        badgeAr: "وكالة إبداعية",
        countryEn: "Saudi Arabia",
        countryAr: "المملكة العربية السعودية",
        descEn: "Strategic creative collaboration on Saudi Founding Day 3D gifts and exhibition booths.",
        descAr: "شراكة إبداعية لتنفيذ توزيعات يوم التأسيس ثلاثية الأبعاد وأجنحة المعارض.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/></svg>`
      },
      {
        name: "Al-Mazaq Roastery & Hospitality",
        sectorKey: "fnb",
        sectorLabelEn: "Specialty Coffee & Hospitality",
        sectorLabelAr: "القهوة المختصة والضيافة",
        badgeEn: "F&B Sector",
        badgeAr: "أغذية وضيافة",
        countryEn: "Riyadh, Saudi Arabia",
        countryAr: "الرياض، السعودية",
        descEn: "3D coffee pouch packaging renders, seasonal menus, and brand visual storytelling.",
        descAr: "تصميم وريندر عبوات القهوة ثلاثية الأبعاد وقوائم الضيافة الموسمية.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/></svg>`
      },
      {
        name: "Veloura Beauty & Spa",
        sectorKey: "wellness",
        sectorLabelEn: "Luxury Cosmetics & Wellness",
        sectorLabelAr: "مستحضرات التجميل والعناية",
        badgeEn: "Beauty & Care",
        badgeAr: "جمال وعناية",
        countryEn: "Jeddah, Saudi Arabia",
        countryAr: "جدة، السعودية",
        descEn: "3D cosmetic bottle studio renders and minimalist luxury social media art direction.",
        descAr: "ريندر استوديو ثلاثي الأبعاد لعبوات التجميل وإدارة فنية لحملات التواصل.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`
      },
      {
        name: "Barq Express Logistics",
        sectorKey: "logistics",
        sectorLabelEn: "Smart Delivery & Fleet Solutions",
        sectorLabelAr: "حلول التوصيل الذكي والأساطيل",
        badgeEn: "Logistics",
        badgeAr: "خدمات لوجستية",
        countryEn: "Riyadh, Saudi Arabia",
        countryAr: "الرياض، السعودية",
        descEn: "Fleet branding wraps, 3D delivery box visuals, and fast-commerce promotional graphics.",
        descAr: "تصميم هوية أسطول المركبات وصناديق التوصيل ثلاثية الأبعاد والحملات الترويجية.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`
      },
      {
        name: "Mansoura Downtown & Eskan",
        sectorKey: "enterprise",
        sectorLabelEn: "Integrated Residential & Commercial",
        sectorLabelAr: "المجمعات السكنية والتجارية",
        badgeEn: "Landmark",
        badgeAr: "مشروع رائد",
        countryEn: "Mansoura, Egypt",
        countryAr: "المنصورة، مصر",
        descEn: "Brand identity, aqua park launch visuals, and large-scale 3D CGI outdoor building wraps.",
        descAr: "الهوية البصرية وحملات الأكوا بارك وإعلانات الأبراج المدمجة بتقنية 3D CGI.",
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`
      }
    ];

    const cmsCollectionSchemas = {
      experience: {
        title: "Experience",
        editorId: "cmsExperienceEditor",
        items: () => experienceData,
        fields: [
          ["company", "Company"],
          ["roleEn", "Role (EN)"],
          ["roleAr", "المسمى الوظيفي (AR)"],
          ["locationEn", "Location (EN)"],
          ["locationAr", "الموقع (AR)"],
          ["countryCode", "Country filter (KSA / Egypt)"],
          ["period", "Period"],
          ["summaryEn", "Description (EN)", "textarea"],
          ["summaryAr", "الوصف (AR)", "textarea"]
        ],
        create: () => ({ company: "", roleEn: "", roleAr: "", locationEn: "", locationAr: "", countryCode: "KSA", period: "", summaryEn: "", summaryAr: "" }),
        heading: (item) => item.company || "New experience"
      },
      software: {
        title: "Software skill",
        editorId: "cmsSoftwareEditor",
        items: () => softwareList,
        fields: [
          ["code", "Short label"],
          ["name", "Software"],
          ["level", "Skill level (%)", "number"],
          ["roleEn", "Description (EN)", "textarea"],
          ["roleAr", "الوصف (AR)", "textarea"]
        ],
        create: () => ({ code: "", name: "", level: 80, roleEn: "", roleAr: "" }),
        heading: (item) => item.name || "New software skill"
      },
      expertise: {
        title: "Expertise",
        editorId: "cmsExpertiseEditor",
        items: () => expertiseTags,
        fields: [["en", "Expertise (EN)"], ["ar", "التخصص (AR)"]],
        create: () => ({ en: "", ar: "" }),
        heading: (item) => item.en || item.ar || "New expertise"
      },
      partner: {
        title: "Partner",
        editorId: "cmsPartnerEditor",
        items: () => partnersData,
        fields: [
          ["name", "Partner name"],
          ["sectorKey", "Sector key"],
          ["sectorLabelEn", "Sector (EN)"],
          ["sectorLabelAr", "القطاع (AR)"],
          ["badgeEn", "Badge (EN)"],
          ["badgeAr", "الشارة (AR)"],
          ["countryEn", "Location (EN)"],
          ["countryAr", "الموقع (AR)"],
          ["descEn", "Description (EN)", "textarea"],
          ["descAr", "الوصف (AR)", "textarea"]
        ],
        create: () => ({ name: "", sectorKey: partnerSectors[0]?.key || "enterprise", sectorLabelEn: "", sectorLabelAr: "", badgeEn: "", badgeAr: "", countryEn: "", countryAr: "", descEn: "", descAr: "", icon: partnersData[0]?.icon || "" }),
        heading: (item) => item.name || "New partner"
      },
      partnerSector: {
        title: "Partner sector",
        editorId: "cmsPartnerSectorEditor",
        items: () => partnerSectors,
        fields: [["key", "Sector key (unique)"], ["en", "Name (EN)"], ["ar", "الاسم (AR)"]],
        create: () => ({ key: "", en: "", ar: "" }),
        heading: (item) => item.en || item.ar || "New sector"
      },
      partnerStat: {
        title: "Partner statistic",
        editorId: "cmsPartnerStatsEditor",
        items: () => partnerStats,
        fields: [["value", "Value"], ["labelEn", "Label (EN)"], ["labelAr", "التسمية (AR)"], ["subEn", "Caption (EN)"], ["subAr", "الوصف (AR)"]],
        create: () => ({ value: "", labelEn: "", labelAr: "", subEn: "", subAr: "" }),
        heading: (item) => item.labelEn || item.labelAr || "New statistic"
      },
      resumeStat: {
        title: "Resume statistic",
        editorId: "cmsResumeStatsEditor",
        items: () => resumeStats,
        fields: [["value", "Value"], ["labelEn", "Label (EN)"], ["labelAr", "التسمية (AR)"], ["subEn", "Caption (EN)"], ["subAr", "الوصف (AR)"]],
        create: () => ({ value: "", labelEn: "", labelAr: "", subEn: "", subAr: "", icon: resumeStats[0]?.icon || "" }),
        heading: (item) => item.labelEn || item.labelAr || "New statistic"
      },
      aboutStat: {
        title: "About statistic",
        editorId: "cmsAboutStatsEditor",
        items: () => aboutStats,
        fields: [["value", "Value"], ["labelEn", "Label (EN)"], ["labelAr", "التسمية (AR)"], ["subEn", "Caption (EN)"], ["subAr", "الوصف (AR)"]],
        create: () => ({ value: "", labelEn: "", labelAr: "", subEn: "", subAr: "" }),
        heading: (item) => item.labelEn || item.labelAr || "New statistic"
      },
      aboutPillar: {
        title: "About section",
        editorId: "cmsAboutPillarsEditor",
        items: () => aboutPillars,
        fields: [["titleEn", "Title (EN)"], ["titleAr", "العنوان (AR)"], ["descEn", "Description (EN)", "textarea"], ["descAr", "الوصف (AR)", "textarea"]],
        create: () => ({ titleEn: "", titleAr: "", descEn: "", descAr: "", icon: aboutPillars[0]?.icon || "" }),
        heading: (item) => item.titleEn || item.titleAr || "New section"
      },
      aboutTag: {
        title: "About tag",
        editorId: "cmsAboutTagsEditor",
        items: () => aboutTags,
        fields: [["value", "Tag"]],
        create: () => ({ value: "" }),
        heading: (item) => item.value || "New tag"
      }
    };

    function escapeCmsHtml(value) {
      return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
      })[char]);
    }

    function renderCmsCollectionEditor(collectionKey, containerId) {
      const schema = cmsCollectionSchemas[collectionKey];
      const container = document.getElementById(containerId);
      if (!schema || !container) return;
      const items = schema.items();

      container.innerHTML = `
        <div class="space-y-4">
          ${items.map((item, index) => `
            <article class="ios-subcard rounded-2xl p-4">
              <div class="mb-3 flex items-center justify-between gap-3">
                <h4 class="truncate text-sm font-bold text-obsidian">${escapeCmsHtml(schema.heading(item))}</h4>
                <button type="button" onclick="removeCmsCollectionItem('${collectionKey}', ${index})" class="shrink-0 rounded-full bg-red-500/10 px-3 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-500/20">Remove</button>
              </div>
              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                ${schema.fields.map(([field, label, type]) => `
                  <label class="block text-[11px] font-semibold text-obsidian">
                    ${label}
                    ${type === "textarea"
                      ? `<textarea rows="2" oninput="updateCmsCollectionField('${collectionKey}', ${index}, '${field}', this.value)" class="mt-1 w-full rounded-xl border border-white bg-white/85 px-3 py-2 text-xs font-normal">${escapeCmsHtml(item[field])}</textarea>`
                      : `<input type="${type || "text"}" ${type === "number" ? 'min="0" max="100"' : ""} value="${escapeCmsHtml(item[field])}" oninput="updateCmsCollectionField('${collectionKey}', ${index}, '${field}', this.value)" class="mt-1 w-full rounded-xl border border-white bg-white/85 px-3 py-2 text-xs font-normal" />`}
                  </label>
                `).join("")}
              </div>
            </article>
          `).join("")}
          ${items.length === 0 ? '<p class="rounded-xl bg-white/60 p-4 text-sm text-slateText">No entries yet. Add one to get started.</p>' : ""}
        </div>
      `;
    }

    function updateCmsCollectionField(collectionKey, index, field, value) {
      const schema = cmsCollectionSchemas[collectionKey];
      const item = schema?.items()[index];
      if (!item || !schema.fields.some(([key]) => key === field)) return;
      const type = schema.fields.find(([key]) => key === field)?.[2];
      item[field] = type === "number" ? Number(value) : value;
    }

    function addCmsCollectionItem(collectionKey) {
      const schema = cmsCollectionSchemas[collectionKey];
      if (!schema) return;
      schema.items().push(schema.create());
      renderCmsCollectionEditor(collectionKey, schema.editorId);
    }

    function removeCmsCollectionItem(collectionKey, index) {
      const schema = cmsCollectionSchemas[collectionKey];
      if (!schema || !schema.items()[index]) return;
      if (!window.confirm(`Remove this ${schema.title.toLowerCase()}?`)) return;
      schema.items().splice(index, 1);
      renderCmsCollectionEditor(collectionKey, schema.editorId);
    }

    function renderCmsPageEditors() {
      const editorIds = {
        experience: "cmsExperienceEditor",
        software: "cmsSoftwareEditor",
        expertise: "cmsExpertiseEditor",
        partner: "cmsPartnerEditor",
        partnerSector: "cmsPartnerSectorEditor",
        partnerStat: "cmsPartnerStatsEditor",
        resumeStat: "cmsResumeStatsEditor",
        aboutStat: "cmsAboutStatsEditor",
        aboutPillar: "cmsAboutPillarsEditor",
        aboutTag: "cmsAboutTagsEditor"
      };
      Object.entries(editorIds).forEach(([key, id]) => renderCmsCollectionEditor(key, id));

      ["degreeEn", "degreeAr", "universityEn", "universityAr", "period"].forEach((field) => {
        const input = document.getElementById(`cmsEducation${field[0].toUpperCase()}${field.slice(1)}`);
        if (input) input.value = educationData[field] || "";
      });
    }

    async function saveCmsPageCollections(sectionName) {
      if (sectionName === "resume" && softwareList.some((item) => !Number.isFinite(item.level) || item.level < 0 || item.level > 100)) {
        showCmsToast("Software skill levels must be numbers from 0 to 100.");
        return;
      }
      if (sectionName === "partners") {
        const sectorKeys = partnerSectors.map((sector) => String(sector.key ?? "").trim());
        if (sectorKeys.some((key) => !/^[a-z0-9_-]+$/i.test(key)) || new Set(sectorKeys).size !== sectorKeys.length) {
          showCmsToast("Partner sector keys may use letters, numbers, dashes, and underscores only, and must be unique.");
          return;
        }
        if (partnersData.some((partner) => !sectorKeys.includes(String(partner.sectorKey ?? "").trim()))) {
          showCmsToast("Each partner must use one of the saved sector keys.");
          return;
        }
        partnerSectors.forEach((sector, index) => {
          sector.key = sectorKeys[index];
        });
        partnersData.forEach((partner) => {
          partner.sectorKey = String(partner.sectorKey).trim();
        });
        if (partnersSectorFilter !== "ALL" && !sectorKeys.includes(partnersSectorFilter)) {
          partnersSectorFilter = "ALL";
        }
      }
      if (sectionName === "resume") renderResumeContent();
      if (sectionName === "partners") renderPartnersContent();
      if (sectionName === "about") renderAboutContent();
      if (await saveCmsState()) showCmsToast(`${sectionName} page changes published.`);
    }

    async function saveCmsEducation() {
      ["degreeEn", "degreeAr", "universityEn", "universityAr", "period"].forEach((field) => {
        const input = document.getElementById(`cmsEducation${field[0].toUpperCase()}${field.slice(1)}`);
        if (input) educationData[field] = input.value.trim();
      });
      renderResumeContent();
      if (await saveCmsState()) showCmsToast("Education details published.");
    }

    let portfolioProjects = [
      {
        id: 1,
        titleEn: "Silvage Medical Branding",
        titleAr: "هوية علامة سالفج الطبية",
        categoryEn: "Branding",
        categoryAr: "هوية بصرية",
        client: "Silvage Medical",
        year: "2025",
        location: "Saudi Arabia",
        locationAr: "المملكة العربية السعودية",
        roleEn: "Lead Brand Designer",
        roleAr: "مصمم هوية رئيسي",
        tools: ["Adobe Illustrator", "Adobe Photoshop", "Brand Guidelines"],
        deliverablesEn: "Brand Identity, Logo System, Medical Visuals, Stationery",
        deliverablesAr: "هوية بصرية متكاملة، نظام الشعار، المطبوعات الطبية",
        descriptionEn: "Complete brand architecture and visual identity for Silvage in the Saudi medical field, combining clinical trust with modern minimalism.",
        descriptionAr: "بناء الهوية البصرية الكاملة لشركة سالفج العاملة في القطاع الطبي بالمملكة العربية السعودية، بأسلوب يجمع بين الثقة الطبية والحداثة.",
        challengeEn: "Creating a distinctive, trustworthy medical identity that stands out in the Saudi healthcare supply sector while remaining clean across digital and clinical packaging.",
        challengeAr: "ابتكار هوية طبية موثوقة ومتميزة في قطاع الإمدادات الطبية السعودي مع الحفاظ على وضوحها عبر العبوات والمنصات الرقمية.",
        solutionEn: "Developed a geometric emblem paired with a calm clinical color palette, modular typography, and strict brand usage guidelines.",
        solutionAr: "تصميم رمز هندسي دقيق مع لوحة ألوان طبية هادئة ونظام خطوط متناسق ودليل إرشادي شامل لتطبيقات الهوية.",
        imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        id: 2,
        titleEn: "Mansoura Downtown Compound",
        titleAr: "داون تاون المنصورة العقارية",
        categoryEn: "Logo & Social Media",
        categoryAr: "لوجو وسوشيال ميديا",
        client: "Mansoura Downtown",
        year: "2024",
        location: "Mansoura, Egypt",
        locationAr: "المنصورة، مصر",
        roleEn: "Senior Visual & Campaign Designer",
        roleAr: "مصمم هويات وحملات أول",
        tools: ["Adobe Illustrator", "Adobe Photoshop", "After Effects"],
        deliverablesEn: "Branding, Social Media Campaigns, Aqua Park Launch Visuals",
        deliverablesAr: "هوية بصرية، حملات سوشيال ميديا، إطلاق أكوا بارك",
        descriptionEn: "Brand identity and digital campaigns for the first real residential compound and aqua park in Mansoura offering integrated lifestyle services.",
        descriptionAr: "تصميم الهوية والحملات الإعلانية لأول كمبوند سكني حقيقي وأكوا بارك في المنصورة يقدم خدمات متكاملة بلا حدود.",
        challengeEn: "Positioning a landmark mixed-use residential and entertainment destination to attract families and investors across the Delta region.",
        challengeAr: "إبراز المشروع كأول وجهة سكنية وترفيهية متكاملة في المنصورة لجذب العائلات والمستثمرين في منطقة الدلتا.",
        solutionEn: "Crafted an architectural crest logo and high-impact seasonal campaign visuals highlighting luxury living and family recreation.",
        solutionAr: "تصميم شعار معماري فخم وحملات إعلانية متكاملة تبرز رفاهية السكن وتجربة الأكوا بارك والخدمات المتكاملة.",
        imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        id: 3,
        titleEn: "Perfect Sport Club",
        titleAr: "نادي بيرفكت الرياضي",
        categoryEn: "Rebranding",
        categoryAr: "إعادة بناء الهوية",
        client: "Perfect Sport Club",
        year: "2022",
        location: "Talkha, Egypt",
        locationAr: "طلخا، مصر",
        roleEn: "Branding & Sports Campaign Designer",
        roleAr: "مصمم هويات وحملات رياضية",
        tools: ["Adobe Illustrator", "Adobe Photoshop"],
        deliverablesEn: "Rebranding, Gymnastics, Judo & Squash Academy Campaigns",
        deliverablesAr: "إعادة بناء الهوية، حملات الجمباز والجودو والسكواش",
        descriptionEn: "Complete rebranding and sports promotional campaigns for gymnastics, judo, and squash academies.",
        descriptionAr: "إعادة تصميم الهوية البصرية والحملات الترويجية لأكاديميات الجمباز والجودو والسكواش بنادي بيرفكت الرياضي.",
        challengeEn: "Modernizing an established multi-sport club identity to energize youth enrollments across diverse athletic disciplines.",
        challengeAr: "تحديث هوية النادي الرياضي العريق بصورة عصرية حماسية لزيادة اشتراكات الناشئين في مختلف الألعاب الفردية.",
        solutionEn: "Built a dynamic athletic visual language with bold typography, energetic lighting compositions, and unified academy sub-badges.",
        solutionAr: "بناء لغة بصرية رياضية ديناميكية بخطوط قوية وإضاءة حماسية وشعارات فرعية موحدة لكل أكاديمية رياضية.",
        imageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        id: 4,
        titleEn: "Dr. Mahmoud Fertility Clinic",
        titleAr: "عيادة د. محمود للحقن المجهري",
        categoryEn: "Social Media Design",
        categoryAr: "تصميم السوشيال ميديا",
        client: "Dr. Mahmoud Clinic",
        year: "2024",
        location: "Egypt",
        locationAr: "مصر",
        roleEn: "Medical Visual & Social Designer",
        roleAr: "مصمم محتوى طبي وسوشيال ميديا",
        tools: ["Adobe Photoshop", "Adobe Illustrator"],
        deliverablesEn: "Medical Infographics, IVF & 4D Ultrasound Campaigns",
        deliverablesAr: "إنفوجرافيك طبي، حملات الحقن المجهري والسونار رباعي الأبعاد",
        descriptionEn: "Educational and promotional social media campaigns covering IVF, safe pregnancy, and maternal healthcare.",
        descriptionAr: "حملات توعوية وإعلانية متخصصة للحمل الآمن، الحقن المجهري، ومتابعة سكر الحمل والسونار رباعي الأبعاد.",
        challengeEn: "Communicating sensitive medical procedures with warmth, clarity, and scientific credibility for expectant families.",
        challengeAr: "تبسيط المعلومات الطبية الدقيقة وتقديمها بأسلوب بصري دافئ ومطمئن يجمع بين المصداقية العلمية والوضوح.",
        solutionEn: "Designed calm pastel-toned visual series, clear medical infographics, and patient-focused awareness posts.",
        solutionAr: "تصميم سلسلة بصرية بألوان هادئة ومريحة للعين مع إنفوجرافيك مبسط ومنشورات توعوية تعزز ثقة المرضى.",
        imageUrl: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        id: 5,
        titleEn: "Al Hazmi Real Estate",
        titleAr: "شركة الحازمي العقارية",
        categoryEn: "3D Work & Logo",
        categoryAr: "أعمال 3D وشعار",
        client: "Al Hazmi Co.",
        year: "2024",
        location: "Saudi Arabia",
        locationAr: "المملكة العربية السعودية",
        roleEn: "3D Visualization & Brand Designer",
        roleAr: "مصمم هوية وإظهار معماري 3D",
        tools: ["Blender 3D", "Adobe Illustrator", "Adobe Photoshop"],
        deliverablesEn: "Corporate Logo & 3D Architectural Visualization",
        deliverablesAr: "تصميم الشعار والريندر المعماري ثلاثي الأبعاد",
        descriptionEn: "Corporate visual identity and photorealistic 3D architectural visualization for Al Hazmi Real Estate in KSA.",
        descriptionAr: "تصميم الهوية البصرية والريندر المعماري ثلاثي الأبعاد لشركة الحازمي العقارية في السعودية.",
        challengeEn: "Delivering an authoritative Saudi real estate corporate brand alongside realistic 3D exterior renders prior to construction.",
        challengeAr: "تقديم هوية عقارية سعودية رصينة مع إظهار معماري ثلاثي الأبعاد واقعي للمشاريع قبل اكتمال التنفيذ.",
        solutionEn: "Combined a monogram logo inspired by architectural geometry with sunlit 3D exterior renders in Blender.",
        solutionAr: "دمج شعار هندسي مستوحى من الخطوط المعمارية مع لقطات ريندر خارجية واقعية بإضاءة طبيعية عبر برنامج Blender.",
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        id: 6,
        titleEn: "Al Amal Real Estate UI Design",
        titleAr: "تصميم واجهة تطبيق الأمل العقارية",
        categoryEn: "UI Design",
        categoryAr: "تصميم واجهات المستخدم UI",
        client: "Al Amal Real Estate",
        year: "2024",
        location: "Egypt",
        locationAr: "مصر",
        roleEn: "UI/UX Visual Designer",
        roleAr: "مصمم واجهات مستخدم UI",
        tools: ["Figma", "Adobe Illustrator", "Adobe Photoshop"],
        deliverablesEn: "UI/UX Interface Design, Real Estate App Screens, Interactive Prototype",
        deliverablesAr: "تصميم واجهات تطبيقات الهواتف الذكية للقطاع العقاري",
        descriptionEn: "Modern user interface design for Al Amal Real Estate mobile platform showcasing residential towers and unit availability.",
        descriptionAr: "تصميم واجهة مستخدم حديثة لمنصة الأمل العقارية لعرض الأبراج السكنية والمشاريع العقارية وتفاصيل الوحدات.",
        challengeEn: "Simplifying property browsing, installment calculators, and floor-plan comparisons on mobile screens.",
        challengeAr: "تبسيط تجربة تصفح الوحدات العقارية وحاسبة الأقساط ومقارنة المخططات الهندسية على شاشات الهواتف الذكية.",
        solutionEn: "Designed a clean card-based UI system with intuitive filters, high-contrast typography, and streamlined inquiry flows.",
        solutionAr: "تصميم واجهة عصرية تعتمد على البطاقات المرنة وفلاتر البحث الذكية وتجربة تصفح سلسة وسريعة.",
        imageUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        id: 7,
        titleEn: "Hempel Industrial & Decorative Paints",
        titleAr: "دهانات همبل أبحر",
        categoryEn: "Social Media & 3D Product",
        categoryAr: "سوشيال ميديا ومنتجات 3D",
        client: "Hempel Obhour",
        year: "2023",
        location: "Jeddah, KSA",
        locationAr: "جدة، السعودية",
        roleEn: "3D Product & Campaign Designer",
        roleAr: "مصمم منتجات 3D وحملات إعلانية",
        tools: ["Blender 3D", "Adobe Substance", "Adobe Photoshop"],
        deliverablesEn: "3D Paint Gallons, Contex & Casa Rustica Campaigns",
        deliverablesAr: "ريندر 3D لعبوات الدهان، حملات كونتكس وكازا رستيكا",
        descriptionEn: "Photorealistic 3D product renders and social media campaigns for Hempel protective and decorative coatings in Jeddah.",
        descriptionAr: "نمذجة ثلاثية الأبعاد لعبوات دهانات همبل وحملات إعلانية لمنتجات كونتكس وكازا رستيكا في أبحر الشمالية بجدة.",
        challengeEn: "Showcasing both heavy-duty protective coatings and luxury decorative wall textures with accurate material reflections.",
        challengeAr: "إبراز جودة الدهانات الإنشائية والديكورية وتأثير ملمس الخامات على الجدران بدقة بصرية عالية.",
        solutionEn: "Modeled exact 3D paint cans with PBR metallic/matte shaders in Blender & Substance paired with rich interior scenes.",
        solutionAr: "نمذجة عبوات الدهان بدقة واقعية مع محاكاة خامات المعادن والطلاء في Blender و Substance ضمن مشاهد ديكورية متكاملة.",
        imageUrl: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        id: 8,
        titleEn: "3D CGI & Outdoor Billboard VFX",
        titleAr: "أعمال 3D CGI وإعلانات الشوارع المدمجة",
        categoryEn: "3D CGI & VFX",
        categoryAr: "خدع بصرية ودمج 3D CGI",
        client: "Eskan Elmansoura / Automotive / Smart Home",
        year: "2024",
        location: "KSA & Egypt",
        locationAr: "السعودية ومصر",
        roleEn: "3D CGI & Compositing Artist",
        roleAr: "فنان 3D CGI ودمج بصري",
        tools: ["Blender 3D", "After Effects", "Adobe Photoshop"],
        deliverablesEn: "CGI Building Wraps, 360° Smart Camera 3D, Automotive Renders",
        deliverablesAr: "دمج إعلانات الأبراج CGI، كاميرا ذكية 360°، ريندر سيارات",
        descriptionEn: "Photorealistic CGI architectural banners for Al Badry Towers & City Center, 360° smart camera clay-to-final renders, and automotive lighting.",
        descriptionAr: "دمج بصري ثلاثي الأبعاد لإعلانات أبراج البدري وسيتي سنتر بالمنصورة، ونمذجة كاميرا المراقبة الذكية وريندر السيارات الواقعي.",
        challengeEn: "Matching real-world camera perspective, daylight shadows, and fabric physics for large-scale outdoor CGI integrations.",
        challengeAr: "مطابقة منظور الكاميرا الواقعي وظلال الإضاءة الطبيعية وحركة الخامات لدمج الإعلانات الضخمة على واجهات الأبراج.",
        solutionEn: "Executed camera tracking, HDRI environment lighting, and multi-pass compositing for seamless photorealism.",
        solutionAr: "تطبيق تتبع الكاميرا وإضاءة HDRI الواقعية والدمج متعدد الطبقات لتحقيق واقعية بصرية كاملة.",
        imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80"
        ]
      },
      {
        id: 9,
        titleEn: "Saudi Founding Day & Kidana Booths",
        titleAr: "منتجات يوم التأسيس وبوثات كدانة",
        categoryEn: "3D Product & Exhibition",
        categoryAr: "منتجات 3D وتصميم معارض",
        client: "P.Team & To Vision (Kidana)",
        year: "2025",
        location: "Saudi Arabia",
        locationAr: "المملكة العربية السعودية",
        roleEn: "3D Exhibition & Product Designer",
        roleAr: "مصمم معارض ومنتجات 3D",
        tools: ["Blender 3D", "Adobe Substance", "Adobe Illustrator"],
        deliverablesEn: "Saudi Founding Day 2025 3D Gifts, Kidana Ramadan Wayfinding",
        deliverablesAr: "توزيعات يوم التأسيس 2025، قوالب إرشادية لموقع إفطار كدانة",
        descriptionEn: "3D modeling for Saudi Founding Day 2025 corporate gifts and modular Ramadan wayfinding banners for Kidana.",
        descriptionAr: "تنفيذ جميع منتجات وتوزيعات يوم التأسيس 2025 بالنمذجة ثلاثية الأبعاد، وتصميم 3 خيارات لقوالب إرشادية لموقع إفطار رمضاني لشركة كدانة.",
        challengeEn: "Blending authentic Saudi heritage motifs with functional, modular crowd-wayfinding structures and corporate gift packaging.",
        challengeAr: "دمج الزخارف التراثية السعودية الأصيلة مع تصاميم لوحات إرشادية عملية وتوزيعات مؤسسية فاخرة ليوم التأسيس.",
        solutionEn: "Created production-ready 3D prototypes with traditional patterns, accurate dimensions, and nighttime lighting previews.",
        solutionAr: "إعداد نماذج ثلاثية الأبعاد جاهزة للتصنيع بزخارف تراثية وأبعاد هندسية دقيقة مع محاكاة الإضاءة الليلية.",
        imageUrl: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=900&q=85",
        gallery: [
          "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80"
        ]
      }
    ];

    const defaultCmsContentData = JSON.parse(JSON.stringify({
      projects: portfolioProjects,
      experience: experienceData,
      software: softwareList,
      education: educationData,
      expertise: expertiseTags,
      partners: partnersData,
      partnerSectors,
      partnerStats,
      resumeStats,
      aboutStats,
      aboutPillars,
      aboutTags
    }));

    function restoreCmsContentDefaults() {
      const defaults = JSON.parse(JSON.stringify(defaultCmsContentData));
      portfolioProjects = defaults.projects;
      cmsPortfolioContentReady = true;
      cmsProjectsLoadState = "ready";
      experienceData = defaults.experience;
      softwareList = defaults.software;
      educationData = defaults.education;
      expertiseTags = defaults.expertise;
      partnersData = defaults.partners;
      partnerSectors = defaults.partnerSectors;
      partnerStats = defaults.partnerStats;
      resumeStats = defaults.resumeStats;
      aboutStats = defaults.aboutStats;
      aboutPillars = defaults.aboutPillars;
      aboutTags = defaults.aboutTags;
    }

    let cardElements = [];
    let virtualIndex = 0;
    let targetIndex = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTarget = 0;
    let dragMoved = false;
    let isStageHovered = false;
    let pointerDownCardId = null;
    let previousCompactViewport = null;

    // ==================== CAROUSEL & PROJECT BROWSING ====================
    function getNextProjectId() {
      return portfolioProjects.reduce((max, project) => Math.max(max, Number(project.id) || 0), 0) + 1;
    }

    function wrapIndex(idx, len) { return ((idx % len) + len) % len; }
    function shortestDelta(index, center, len) {
      let d = index - center;
      while (d > len / 2) d -= len;
      while (d < -len / 2) d += len;
      return d;
    }

    function getProjectImageSources(source) {
      try {
        const url = new URL(source, window.location.href);
        if (url.hostname !== "images.unsplash.com") {
          const o = __O(source, 480);
          if (o === source) return { src: source, srcset: "" };
          return { src: __O(source, 480), srcset: [320, 480, 640].map((w) => `${__O(source, w)} ${w}w`).join(", ") };
        }
        const atWidth = (width) => {
          const sizedUrl = new URL(url);
          sizedUrl.searchParams.set("auto", "format");
          sizedUrl.searchParams.set("w", String(width));
          sizedUrl.searchParams.set("q", "75");
          return sizedUrl.toString();
        };
        return {
          src: atWidth(720),
          srcset: [480, 720, 960].map((width) => `${atWidth(width)} ${width}w`).join(", ")
        };
      } catch {
        return { src: source, srcset: "" };
      }
    }

    function buildCarouselCards() {
      const stage = document.getElementById("carouselStage");
      if (!stage) return;
      stage.innerHTML = "";
      cardElements = [];
      if (!cmsPortfolioContentReady) {
        const isAr = currentLang === "ar";
        const messages = {
          pending: isAr ? "جارٍ تحميل مشاريعك…" : "Loading your projects…",
          empty: isAr ? "لا توجد مشاريع منشورة بعد." : "No projects are published yet.",
          error: isAr ? "تعذر تحميل المشاريع. تحقق من اتصالك." : "Projects could not be loaded. Check your connection."
        };
        const isPending = cmsProjectsLoadState === "pending";
        stage.innerHTML = `<div class="carousel-empty-state" role="status">${isPending ? '<span class="carousel-empty-state-mark" aria-hidden="true"></span>' : ""}<p>${messages[cmsProjectsLoadState] || messages.pending}</p></div>`;
        return;
      }

      portfolioProjects.forEach((proj, index) => {
        const card = document.createElement("article");
        card.className = "carousel-card group";
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.dataset.projectId = String(proj.id);
        const title = currentLang === "ar" ? proj.titleAr : proj.titleEn;
        const cat = currentLang === "ar" ? proj.categoryAr : proj.categoryEn;
        const imageSources = getProjectImageSources(proj.imageUrl || "");
        const isRecommended = getProjectMatchScore(proj) > 0;
        const recLabel = currentLang === "ar" ? "★ مقترح لك" : "★ For You";

        card.innerHTML = `
          <div class="card-inner">
            <img class="card-backdrop-img" alt="" aria-hidden="true" loading="lazy" decoding="async" />
            <img class="card-main-img" alt="${title}" loading="lazy" decoding="async" />
            ${isRecommended ? `
              <div class="absolute top-3.5 start-3.5 px-2.5 py-1 rounded-full bg-[#111214]/85 backdrop-blur-md border border-white/30 text-[10px] font-bold text-white shadow-sm pointer-events-none">
                ${recLabel}
              </div>
            ` : ""}
            <!-- Permanent Frosted Glass Title & Category Caption -->
            <div class="absolute inset-x-0 bottom-0 pt-14 pb-4 px-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white transition-all duration-300 pointer-events-none">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-[10px] font-semibold uppercase tracking-wider text-white/95">${cat}</span>
                <span class="text-[10px] font-mono text-white/75">${String(index + 1).padStart(2, "0")}</span>
              </div>
              <h3 class="text-sm sm:text-base font-bold leading-snug text-white drop-shadow-sm line-clamp-1">${title}</h3>
            </div>
          </div>
        `;
        const image = card.querySelector(".card-main-img");
        if (image) {
          image.dataset.imageSrc = imageSources.src;
          image.dataset.imageSrcset = imageSources.srcset;
          image.sizes = "(max-width: 639px) 68vw, 300px";
        }
        const backdropImage = card.querySelector(".card-backdrop-img");
        if (backdropImage) {
          backdropImage.dataset.imageSrc = imageSources.src;
        }

        card.addEventListener("pointerdown", () => {
          pointerDownCardId = proj.id;
        });

        card.addEventListener("click", (e) => {
          e.stopPropagation();
          if (!dragMoved) {
            openProjectPage(proj.id);
          }
        });

        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openProjectPage(proj.id);
          }
        });

        stage.appendChild(card);
        cardElements.push(card);
      });
      buildMobileFeed();
    }

    function buildMobileFeed() {
      const feed = document.getElementById("mobileFeed");
      if (!feed) return;
      feed.innerHTML = "";
      if (!cmsPortfolioContentReady) return;
      const isAr = currentLang === "ar";
      const head = document.createElement("div");
      head.className = "mfeed-head";
      head.innerHTML = `<span>${isAr ? "أحدث الأعمال" : "Selected work"}</span><b>${String(portfolioProjects.length).padStart(2, "0")}</b>`;
      feed.appendChild(head);
      try { if (portfolioProjects[0]?.imageUrl) localStorage.setItem("mk-first-img", portfolioProjects[0].imageUrl); } catch {}
      const GROUPS = [
        [/3D|Industrial|Packaging/i, "3D & Packaging", "ثلاثي الأبعاد والتغليف"],
        [/National|Royal|Commemorative/i, "National & Royal", "مناسبات وطنية"],
        [/Brand|Menu|Identity/i, "Branding", "الهوية البصرية"],
        [/Social Media/i, "Social Media", "سوشيال ميديا"],
        [/./, "Campaigns", "حملات تسويقية"]
      ];
      const catKey = (p) => { const g = GROUPS.find((x) => x[0].test(p.categoryEn || "")); return g ? (isAr ? g[2] : g[1]) : ""; };
      const cats = GROUPS.map((g) => (isAr ? g[2] : g[1])).filter((l) => portfolioProjects.some((p) => catKey(p) === l));
      if (cats.length > 1) {
        const chips = document.createElement("div");
        chips.className = "mfeed-chips";
        const mk = (label, val) => `<button type="button" class="mfeed-chip${(window.__mfeedCat || "") === val ? " active" : ""}" data-cat="${val.replace(/"/g, "&quot;")}">${label.replace(/</g, "&lt;")}</button>`;
        chips.innerHTML = mk(isAr ? "الكل" : "All", "") + cats.map((c) => mk(c, c)).join("");
        chips.addEventListener("click", (e) => {
          const b = e.target.closest(".mfeed-chip");
          if (!b) return;
          window.__mfeedCat = b.getAttribute("data-cat") || "";
          buildMobileFeed();
        });
        feed.appendChild(chips);
      }
      portfolioProjects.filter((p) => !window.__mfeedCat || catKey(p) === window.__mfeedCat).forEach((proj, index) => {
        const title = isAr ? proj.titleAr : proj.titleEn;
        const cat = isAr ? proj.categoryAr : proj.categoryEn;
        const src = getProjectImageSources(proj.imageUrl || "").src;
        const el = document.createElement("article");
        el.className = "mfeed-card";
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        const safe = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
        let ratios = {};
        try { ratios = JSON.parse(localStorage.getItem("mk-img-ratio") || "{}"); } catch {}
        const knownRatio = ratios[proj.imageUrl || ""] || "1 / 1";
        el.innerHTML = `
          <div class="mfeed-media" style="aspect-ratio:${knownRatio}">
            <img src="${safe(__O(src, 640))}" srcset="${[320, 480, 640, 828, 1080].map((w) => `${safe(__O(src, w))} ${w}w`).join(", ")}" sizes="100vw" alt="${safe(title)}" ${index < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />
            <span class="mfeed-num">${String(index + 1).padStart(2, "0")}</span>
          </div>
          <div class="mfeed-body">
            <span class="mfeed-cat">${safe(cat)}</span>
            <h3 class="mfeed-title">${safe(title)}</h3>
            <span class="mfeed-cta">${isAr ? "شوف المشروع" : "View project"} <i aria-hidden="true">${isAr ? "←" : "→"}</i></span>
          </div>`;
        const feedImg = el.querySelector(".mfeed-media img");
        const rememberRatio = () => {
          if (!feedImg.naturalWidth) return;
          try {
            const r = JSON.parse(localStorage.getItem("mk-img-ratio") || "{}");
            r[proj.imageUrl || ""] = `${feedImg.naturalWidth} / ${feedImg.naturalHeight}`;
            localStorage.setItem("mk-img-ratio", JSON.stringify(r));
          } catch {}
          el.querySelector(".mfeed-media").style.aspectRatio = `${feedImg.naturalWidth} / ${feedImg.naturalHeight}`;
        };
        if (feedImg.complete) rememberRatio(); else feedImg.addEventListener("load", rememberRatio, { once: true });
        el.addEventListener("click", () => openProjectPage(proj.id));
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProjectPage(proj.id); }
        });
        feed.appendChild(el);
      });
    }

    function detectCardAtPoint(clientX, clientY) {
      const elements = document.elementsFromPoint(clientX, clientY);
      for (const el of elements) {
        const card = el.closest && el.closest(".carousel-card");
        if (card && card.dataset.projectId) {
          return Number(card.dataset.projectId);
        }
      }
      return null;
    }

    function renderCarouselFrame() {
      const homeView = document.getElementById("homePortfolioView");
      const isHomeVisible = homeView && !homeView.classList.contains("hidden");

      if (isHomeVisible && cardElements.length > 0) {
        const vw = window.innerWidth;
        const isCompactViewport = vw <= 639;
        if (previousCompactViewport !== isCompactViewport) {
          if (isCompactViewport) targetIndex = Math.round(targetIndex);
          virtualIndex = targetIndex;
          previousCompactViewport = isCompactViewport;
        }
        if (!isDragging && !isStageHovered && !isCompactViewport) targetIndex += 0.0022;
        virtualIndex += (targetIndex - virtualIndex) * 0.08;
        const total = portfolioProjects.length;

        const cardWidth = isCompactViewport ? Math.min(260, Math.max(220, vw * 0.68)) : 300;
        const radius = isCompactViewport ? 0 : Math.max(660, vw * 0.46);
        const centerRecess = 460;
        const minChordAngle = isCompactViewport ? 0 : 2 * Math.asin(cardWidth / (2 * radius));
        const angleStep = isCompactViewport ? 0 : minChordAngle + 0.022;

        for (let i = 0; i < total; i++) {
          const card = cardElements[i];
          const d = shortestDelta(i, virtualIndex, total);
          const absD = Math.abs(d);

          if (absD > (isCompactViewport ? 0.9 : 4.2)) {
            card.style.opacity = "0";
            card.style.pointerEvents = "none";
            continue;
          }

          card.style.opacity = "1";
          card.style.pointerEvents = "auto";

          const image = card.querySelector(".card-main-img");
          if (image && !image.getAttribute("src") && image.dataset.imageSrc) {
            if (image.dataset.imageSrcset) image.srcset = image.dataset.imageSrcset;
            image.fetchPriority = absD < 0.5 ? "high" : "auto";
            image.setAttribute("src", image.dataset.imageSrc);
          }
          const backdropImage = card.querySelector(".card-backdrop-img");
          if (backdropImage && !backdropImage.getAttribute("src") && backdropImage.dataset.imageSrc) {
            backdropImage.setAttribute("src", backdropImage.dataset.imageSrc);
          }

          const theta = d * angleStep;
          const xPos = isCompactViewport ? d * (cardWidth + 28) : Math.sin(theta) * radius;
          const zPos = isCompactViewport ? -absD * 10 : (1 - Math.cos(theta)) * radius - centerRecess;
          const rotateYDeg = isCompactViewport ? -d * 4 : (-theta * 180) / Math.PI;

          card.style.transform = `translate3d(${xPos.toFixed(2)}px, 0px, ${zPos.toFixed(2)}px) rotateY(${rotateYDeg.toFixed(2)}deg)`;
          card.style.zIndex = isCompactViewport
            ? Math.round(100 - absD * 10)
            : Math.round(100 + (1 - Math.cos(theta)) * 200);
        }
      }
      requestAnimationFrame(renderCarouselFrame);
    }

    // ==================== PAGE CONTENT & NAVIGATION ====================
    function setResumeCountry(filter) {
      resumeCountryFilter = filter;
      renderResumeContent();
    }

    function renderResumeContent() {
      const container = document.getElementById("resumeDynamicContainer");
      if (!container) return;
      const isAr = currentLang === "ar";
      const filteredExp = resumeCountryFilter === "ALL"
        ? experienceData
        : experienceData.filter((item) => item.countryCode === resumeCountryFilter);
      const ksaCount = experienceData.filter((item) => item.countryCode === "KSA").length;
      const egyptCount = experienceData.filter((item) => item.countryCode === "Egypt").length;

      container.innerHTML = `
        <div class="glass-card inner-anim-card rounded-[32px] p-6 sm:p-10" style="animation-delay: 0.04s">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="inner-anim-text" style="animation-delay: 0.12s">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 text-xs font-semibold text-[#111214] mb-3 shadow-sm">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>${isAr ? "السيرة الذاتية التنفيذية • 2026" : "Executive Curriculum Vitae • 2026"}</span>
              </div>
              <h2 class="text-2xl sm:text-4xl font-bold text-[#111214] tracking-tight">
                ${escapeCmsHtml(isAr ? cmsConfig.resumeTitleAr : cmsConfig.resumeTitleEn)}
              </h2>
              <p class="mt-2 text-xs sm:text-sm text-[#5A5C60] max-w-2xl leading-relaxed">
                ${escapeCmsHtml(isAr ? cmsConfig.resumeIntroAr : cmsConfig.resumeIntroEn)}
              </p>
            </div>
            <div class="flex flex-wrap gap-2 inner-anim-text" style="animation-delay: 0.18s">
              <button type="button" onclick="setResumeCountry('ALL')" class="px-4 py-2 rounded-full text-xs font-semibold transition-all ${resumeCountryFilter === 'ALL' ? 'bg-[#111214] text-white shadow' : 'bg-white/80 text-[#5A5C60] hover:text-[#111214]'}">
                ${isAr ? `الكل (${experienceData.length})` : `All Markets (${experienceData.length})`}
              </button>
              <button type="button" onclick="setResumeCountry('KSA')" class="px-4 py-2 rounded-full text-xs font-semibold transition-all ${resumeCountryFilter === 'KSA' ? 'bg-[#111214] text-white shadow' : 'bg-white/80 text-[#5A5C60] hover:text-[#111214]'}">
                ${isAr ? `السعودية (${ksaCount})` : `Saudi Arabia (${ksaCount})`}
              </button>
              <button type="button" onclick="setResumeCountry('Egypt')" class="px-4 py-2 rounded-full text-xs font-semibold transition-all ${resumeCountryFilter === 'Egypt' ? 'bg-[#111214] text-white shadow' : 'bg-white/80 text-[#5A5C60] hover:text-[#111214]'}">
                ${isAr ? `مصر (${egyptCount})` : `Egypt (${egyptCount})`}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            ${resumeStats.map((st, idx) => `
              <div class="ios-subcard inner-anim-card rounded-2xl p-5 flex items-start gap-4" style="animation-delay: ${(0.18 + idx * 0.06).toFixed(2)}s">
                <div class="w-11 h-11 rounded-xl bg-[#111214] text-white flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                  ${st.icon}
                </div>
                <div>
                  <div class="text-2xl font-bold text-[#111214] leading-none">${escapeCmsHtml(st.value)}</div>
                  <div class="text-xs font-semibold text-[#111214] mt-1.5">${escapeCmsHtml(isAr ? st.labelAr : st.labelEn)}</div>
                  <div class="text-[11px] text-[#5A5C60] mt-0.5">${escapeCmsHtml(isAr ? st.subAr : st.subEn)}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 glass-card inner-anim-card rounded-[32px] p-6 sm:p-8" style="animation-delay: 0.22s">
            <div class="flex items-center gap-3 mb-6 inner-anim-text" style="animation-delay: 0.26s">
              <div class="w-9 h-9 rounded-xl bg-[#111214] text-white flex items-center justify-center">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
              </div>
              <h3 class="text-lg sm:text-xl font-bold text-[#111214]">
                ${isAr ? "المسيرة المهنية والخبرات" : "Professional Experience Timeline"}
              </h3>
            </div>

            <div class="relative border-s-2 border-[#111214]/15 ps-6 space-y-6 ms-2">
              ${filteredExp.map((exp, idx) => `
                <div class="relative ios-subcard inner-anim-card rounded-2xl p-4 sm:p-5" style="animation-delay: ${(0.28 + idx * 0.05).toFixed(2)}s">
                  <span class="absolute -start-[31px] top-6 w-3.5 h-3.5 rounded-full bg-[#111214] ring-4 ring-white"></span>
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <h4 class="text-sm sm:text-base font-bold text-[#111214]">${escapeCmsHtml(isAr ? exp.roleAr : exp.roleEn)}</h4>
                    <span class="px-3 py-1 rounded-full bg-[#111214]/5 text-[11px] font-semibold text-[#111214]">${escapeCmsHtml(exp.period)}</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-3 text-xs font-medium text-[#5A5C60] mt-1">
                    <span class="text-[#111214] font-semibold">${escapeCmsHtml(exp.company)}</span>
                    <span>•</span>
                    <span>${escapeCmsHtml(isAr ? exp.locationAr : exp.locationEn)}</span>
                  </div>
                  <p class="text-xs text-[#45474A] mt-2.5 leading-relaxed">${escapeCmsHtml(isAr ? exp.summaryAr : exp.summaryEn)}</p>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="lg:col-span-5 space-y-6">
            <div class="glass-card inner-anim-card rounded-[32px] p-6 sm:p-8" style="animation-delay: 0.28s">
              <div class="flex items-center gap-3 mb-5 inner-anim-text" style="animation-delay: 0.32s">
                <div class="w-9 h-9 rounded-xl bg-[#111214] text-white flex items-center justify-center">
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                </div>
                <h3 class="text-lg font-bold text-[#111214]">
                  ${isAr ? "البرامج والأدوات التقنية" : "Software & Technical Mastery"}
                </h3>
              </div>
              <div class="space-y-4">
                ${softwareList.map((sw, idx) => `
                  <div class="inner-anim-text" style="animation-delay: ${(0.34 + idx * 0.04).toFixed(2)}s">
                    <div class="flex items-center justify-between text-xs mb-1.5">
                      <div class="flex items-center gap-2">
                        <span class="px-2 py-0.5 rounded-md bg-[#111214] text-white font-bold text-[10px]">${escapeCmsHtml(sw.code)}</span>
                        <span class="font-semibold text-[#111214]">${escapeCmsHtml(sw.name)}</span>
                      </div>
                      <span class="font-bold text-[#111214]">${escapeCmsHtml(sw.level)}%</span>
                    </div>
                    <div class="w-full h-2 rounded-full bg-black/10 overflow-hidden">
                      <div class="h-full rounded-full bg-[#111214] inner-skill-bar" style="width: ${Math.min(100, Math.max(0, Number(sw.level) || 0))}%; animation-delay: ${(0.4 + idx * 0.05).toFixed(2)}s"></div>
                    </div>
                    <span class="block text-[10px] text-[#5A5C60] mt-1">${escapeCmsHtml(isAr ? sw.roleAr : sw.roleEn)}</span>
                  </div>
                `).join("")}
              </div>
            </div>

            <div class="glass-card inner-anim-card rounded-[32px] p-6 sm:p-8" style="animation-delay: 0.36s">
              <div class="flex items-center gap-3 mb-4 inner-anim-text" style="animation-delay: 0.4s">
                <div class="w-9 h-9 rounded-xl bg-[#111214] text-white flex items-center justify-center">
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                </div>
                <h3 class="text-lg font-bold text-[#111214]">
                  ${isAr ? "التعليم ومجالات التخصص" : "Education & Core Expertise"}
                </h3>
              </div>
              <div class="p-4 rounded-2xl ios-subcard mb-5">
                <div class="text-xs font-bold text-[#111214]">${escapeCmsHtml(isAr ? educationData.degreeAr : educationData.degreeEn)}</div>
                <div class="text-xs text-[#5A5C60] mt-0.5">${escapeCmsHtml(isAr ? educationData.universityAr : educationData.universityEn)}</div>
                <span class="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-[#111214]/5 text-[11px] font-semibold text-[#111214]">${escapeCmsHtml(educationData.period)}</span>
              </div>
              <div class="flex flex-wrap gap-2">
                ${expertiseTags.map((tag, idx) => `
                  <span class="inner-anim-text px-3 py-1.5 rounded-full bg-white/85 border border-white text-xs font-medium text-[#111214] shadow-sm hover:-translate-y-0.5 transition-transform" style="animation-delay: ${(0.44 + idx * 0.03).toFixed(2)}s">
                    ${escapeCmsHtml(isAr ? tag.ar : tag.en)}
                  </span>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function setPartnersSector(sector) {
      partnersSectorFilter = sector;
      renderPartnersContent();
    }

    function renderPartnersContent() {
      const container = document.getElementById("partnersDynamicContainer");
      if (!container) return;
      const isAr = currentLang === "ar";
      const filteredPartners = partnersSectorFilter === "ALL"
        ? partnersData
        : partnersData.filter((p) => p.sectorKey === partnersSectorFilter);

      const sectors = [{ key: "ALL", en: "All Partners", ar: "جميع الشركاء" }, ...partnerSectors];

      container.innerHTML = `
        <div class="glass-card inner-anim-card rounded-[32px] p-6 sm:p-10" style="animation-delay: 0.04s">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="inner-anim-text" style="animation-delay: 0.1s">
              <span class="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-[#5A5C60] mb-2">
                ${isAr ? "شركاء النجاح • السعودية والمنطقة" : "Partners of Success • KSA & Regional"}
              </span>
              <h2 class="text-2xl sm:text-4xl font-bold text-[#111214] tracking-tight">
                ${escapeCmsHtml(isAr ? cmsConfig.partnersTitleAr : cmsConfig.partnersTitleEn)}
              </h2>
            </div>
            <div class="flex flex-wrap gap-2 inner-anim-text" style="animation-delay: 0.16s">
              ${sectors.map(sec => `
                <button type="button" onclick="setPartnersSector('${sec.key}')" class="px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${partnersSectorFilter === sec.key ? 'bg-[#111214] text-white shadow' : 'bg-white/80 text-[#5A5C60] hover:text-[#111214]'}">
                  ${escapeCmsHtml(isAr ? sec.ar : sec.en)}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            ${partnerStats.map((st, idx) => `
              <div class="ios-subcard inner-anim-card rounded-2xl p-5" style="animation-delay: ${(0.18 + idx * 0.05).toFixed(2)}s">
                <div class="text-2xl font-bold text-[#111214]">${escapeCmsHtml(st.value)}</div>
                <div class="text-xs font-semibold text-[#111214] mt-1">${escapeCmsHtml(isAr ? st.labelAr : st.labelEn)}</div>
                <div class="text-[11px] text-[#5A5C60] mt-0.5">${escapeCmsHtml(isAr ? st.subAr : st.subEn)}</div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          ${filteredPartners.map((partner, idx) => `
            <article class="glass-card inner-anim-card rounded-[28px] p-6 flex flex-col justify-between group" style="animation-delay: ${(0.24 + idx * 0.05).toFixed(2)}s">
              <div>
                <div class="flex items-center justify-between gap-3 mb-4">
                  <div class="w-11 h-11 rounded-2xl bg-[#111214] text-white flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105">
                    ${partner.icon}
                  </div>
                  <span class="px-3 py-1 rounded-full bg-white text-[11px] font-semibold text-[#111214] border border-black/5">
                    ${escapeCmsHtml(isAr ? partner.badgeAr : partner.badgeEn)}
                  </span>
                </div>
                <h3 class="text-lg font-bold text-[#111214]">${escapeCmsHtml(partner.name)}</h3>
                <span class="block text-[11px] font-semibold text-[#5A5C60] mt-0.5">${escapeCmsHtml(isAr ? partner.sectorLabelAr : partner.sectorLabelEn)}</span>
                <p class="text-xs text-[#45474A] mt-3 leading-relaxed">${escapeCmsHtml(isAr ? partner.descAr : partner.descEn)}</p>
              </div>
              <div class="mt-5 pt-4 border-t border-black/5 flex items-center justify-between text-[11px] font-medium text-[#5A5C60]">
                <span>${escapeCmsHtml(isAr ? partner.countryAr : partner.countryEn)}</span>
                <span class="text-[#111214] font-semibold">${isAr ? "شريك نجاح معتمد" : "Verified Partner"}</span>
              </div>
            </article>
          `).join("")}
        </div>
      `;
    }

    function renderAboutContent() {
      const container = document.getElementById("aboutDynamicContainer");
      if (!container) return;
      const isAr = currentLang === "ar";

      container.innerHTML = `
        <div class="glass-card inner-anim-card rounded-[32px] p-6 sm:p-10" style="animation-delay: 0.04s">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="max-w-3xl inner-anim-text" style="animation-delay: 0.1s">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 text-xs font-semibold text-[#111214] mb-3 shadow-sm">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>${escapeCmsHtml(isAr ? cmsConfig.aboutStatusAr : cmsConfig.aboutStatusEn)}</span>
              </div>
              <h2 class="text-2xl sm:text-4xl font-bold text-[#111214] tracking-tight">
                ${escapeCmsHtml(isAr ? cmsConfig.aboutTitleAr : cmsConfig.aboutTitleEn)}
              </h2>
              <p class="mt-3 text-xs sm:text-sm text-[#45474A] leading-relaxed">
                ${escapeCmsHtml(isAr ? cmsConfig.aboutBioAr : cmsConfig.aboutBioEn)}
              </p>
              <div class="flex flex-wrap gap-2 mt-4">
                ${aboutTags.map((tag, idx) => `<span class="px-3 py-1 rounded-full ${idx === 0 ? "bg-[#111214] text-white" : "bg-white text-[#111214]"} text-[11px] font-semibold">#${escapeCmsHtml(tag.value)}</span>`).join("")}
              </div>
            </div>
            <div class="flex flex-wrap gap-3 shrink-0 inner-anim-text" style="animation-delay: 0.16s">
              <button type="button" onclick="switchPage('home')" class="px-5 py-3 rounded-full bg-[#111214] text-white text-xs font-semibold shadow hover:opacity-90 transition-all">
                ${isAr ? "استعرض الأعمال" : "Explore Works"}
              </button>
              <button type="button" onclick="switchPage('resume')" class="px-5 py-3 rounded-full bg-white text-[#111214] text-xs font-semibold shadow-sm hover:bg-white/90 transition-all">
                ${isAr ? "السيرة الذاتية" : "View Resume"}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            ${aboutStats.map((st, idx) => `
              <div class="ios-subcard inner-anim-card rounded-2xl p-5" style="animation-delay: ${(0.2 + idx * 0.05).toFixed(2)}s">
                <div class="text-2xl font-bold text-[#111214]">${escapeCmsHtml(st.value)}</div>
                <div class="text-xs font-semibold text-[#111214] mt-1">${escapeCmsHtml(isAr ? st.labelAr : st.labelEn)}</div>
                <div class="text-[11px] text-[#5A5C60] mt-0.5">${escapeCmsHtml(isAr ? st.subAr : st.subEn)}</div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          ${aboutPillars.map((pil, idx) => `
            <div class="glass-card inner-anim-card rounded-[28px] p-6 sm:p-7" style="animation-delay: ${(0.26 + idx * 0.06).toFixed(2)}s">
              <div class="w-11 h-11 rounded-2xl bg-[#111214] text-white flex items-center justify-center mb-4">
                ${pil.icon}
              </div>
              <h3 class="text-base sm:text-lg font-bold text-[#111214]">${escapeCmsHtml(isAr ? pil.titleAr : pil.titleEn)}</h3>
              <p class="text-xs sm:text-sm text-[#45474A] mt-2 leading-relaxed">${escapeCmsHtml(isAr ? pil.descAr : pil.descEn)}</p>
            </div>
          `).join("")}
        </div>
      `;
    }

    function switchPage(pageName, projectId = null) {
      if (pageName === "project" && !cmsPortfolioContentReady) return;
      if (pageName === "admin" && !isAdminAuthenticated) {
        openAdminLoginModal();
        return;
      }
      document.body.classList.toggle("admin-dashboard-active", pageName === "admin");
      const pages = {
        home: document.getElementById("homePortfolioView"),
        resume: document.getElementById("resumeView"),
        partners: document.getElementById("partnersView"),
        blog: document.getElementById("blogView"),
        about: document.getElementById("aboutView"),
        project: document.getElementById("projectPageView"),
        admin: document.getElementById("adminDashboardView")
      };

      Object.entries(pages).forEach(([key, el]) => {
        if (!el) return;
        if (key === pageName) {
          el.classList.remove("hidden");
        } else {
          el.classList.add("hidden");
        }
      });

      const activeNavKey = pageName === "project" ? "home" : pageName;
      if (pageName !== "project") updatePageMetadata(pageName);
      document.querySelectorAll(".nav-pill-btn").forEach((btn) => {
        const isActive = btn.getAttribute("data-page") === activeNavKey;
        if (isActive) {
          btn.classList.add("active", "bg-[#111214]", "text-white", "font-semibold", "shadow-sm");
          btn.classList.remove("text-[#5A5C60]", "font-medium");
          btn.setAttribute("aria-current", "page");
        } else {
          btn.classList.remove("active", "bg-[#111214]", "text-white", "font-semibold", "shadow-sm");
          btn.classList.add("text-[#5A5C60]", "font-medium");
          btn.removeAttribute("aria-current");
        }
        if (isActive && btn.closest(".mobile-page-nav")) {
          btn.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "nearest",
            inline: "center"
          });
        }
      });

      if (pageName === "project" && projectId !== null) {
        renderProjectPage(projectId);
        if (window.location.hash !== `#project/${projectId}`) {
          history.replaceState(null, "", `#project/${projectId}`);
        }
      } else {
        if (window.location.hash !== `#${pageName}`) {
          history.replaceState(null, "", `#${pageName}`);
        }
      }

      if (pageName === "resume") renderResumeContent();
      if (pageName === "partners") renderPartnersContent();
      if (pageName === "about") renderAboutContent();
      if (pageName === "blog" && typeof window.renderBlogContent === "function") window.renderBlogContent();
      if (pageName === "admin") renderAdminDashboard();
      window.scrollTo(0, 0);
    }

    // GoatCounter conversion events: one plain name per action, so the dashboard
    // reads "whatsapp-tap", "pdf-download", "project-open" as rows of their own.
    function gcEvent(name) {
      try {
        if (window.goatcounter && typeof window.goatcounter.count === "function") {
          window.goatcounter.count({ path: name, event: true, title: name, no_session: true });
        }
      } catch (e) { /* analytics must never break the page */ }
    }
    document.addEventListener("click", (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href*="wa.me"]') : null;
      if (a) gcEvent("whatsapp-tap");
    }, true);

    function openProjectPage(projectId) {
      gcEvent("project-open");
      // The work is a view inside this page, so the visit needs its own path or the
      // analytics can only ever report the home page.
      if (window.mkGC) window.mkGC("/work");
      switchPage("project", projectId);
    }

    let projectImageLightboxReturnFocus = null;

    function openProjectImageLightbox(imageUrl, imageAlt) {
      if (!imageUrl) return;
      const lightbox = document.getElementById("projectImageLightbox");
      const image = document.getElementById("projectImageLightboxImage");
      const caption = document.getElementById("projectImageLightboxCaption");
      const error = document.getElementById("projectImageLightboxError");
      const closeButton = document.getElementById("closeProjectImageLightboxBtn");
      if (!lightbox || !image || !caption || !error || !closeButton) return;

      projectImageLightboxReturnFocus = document.activeElement;
      error.classList.add("hidden");
      image.alt = imageAlt || "";
      caption.textContent = imageAlt || "";
      image.onload = () => {
        if (!lightbox.classList.contains("hidden")) error.classList.add("hidden");
      };
      image.onerror = () => {
        if (!lightbox.classList.contains("hidden")) error.classList.remove("hidden");
      };
      image.src = __O(imageUrl);
      lightbox.classList.remove("hidden");
      document.body.classList.add("project-image-lightbox-active");
      closeButton.focus();
    }

    function closeProjectImageLightbox() {
      const lightbox = document.getElementById("projectImageLightbox");
      const image = document.getElementById("projectImageLightboxImage");
      if (!lightbox || lightbox.classList.contains("hidden")) return;
      lightbox.classList.add("hidden");
      document.body.classList.remove("project-image-lightbox-active");
      if (image) {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute("src");
      }
      if (projectImageLightboxReturnFocus instanceof HTMLElement) {
        projectImageLightboxReturnFocus.focus();
      }
      projectImageLightboxReturnFocus = null;
    }

    function renderProjectPage(projectId) {
      const requestedIndex = portfolioProjects.findIndex((p) => p.id === Number(projectId));
      const projIndex = requestedIndex === -1 ? 0 : requestedIndex;
      const proj = portfolioProjects[projIndex];
      if (!proj) return;

      const normalizedProjectTitle = String(proj.titleEn || "")
        .trim()
        .toLocaleLowerCase()
        .replace(/[–—]/g, "-")
        .replace(/\s+/g, " ");
      const isReemCookiesProject = normalizedProjectTitle === "reem cookies - social media & marketing campaign";
      const isSamsuBrandProject = normalizedProjectTitle === "samsu brand - e-commerce marketing campaign";

      activeProjectId = proj.id;
      trackVisitorProjectInterest(proj);
      const isAr = currentLang === "ar";
      updatePageMetadata("project", proj);

      // Labels & Navigation Counter
      document.getElementById("backToWorkArrow").textContent = isAr ? "→" : "←";
      document.getElementById("backToWorkLabel").textContent = isAr ? "العودة لجميع الأعمال" : "Back to All Work";
      document.getElementById("projectCounterBadge").textContent = `${String(projIndex + 1).padStart(2, "0")} / ${String(portfolioProjects.length).padStart(2, "0")}`;

      // Quick Number Tabs (01 .. 09)
      const quickTabs = document.getElementById("projectQuickTabs");
      if (quickTabs) {
        quickTabs.innerHTML = portfolioProjects.map((p, index) => {
          const isCurrent = p.id === proj.id;
          return `
            <button type="button" onclick="openProjectPage(${p.id})" title="${isAr ? p.titleAr : p.titleEn}" class="w-7 h-7 rounded-full text-[11px] font-bold transition-all ${isCurrent ? 'bg-[#111214] text-white shadow-sm' : 'text-[#5A5C60] hover:bg-white/80 hover:text-[#111214]'}">
              ${String(index + 1).padStart(2, "0")}
            </button>
          `;
        }).join("");
      }

      // Hero Showcase & Metadata
      const coverBox = document.getElementById("modalProjectImage").parentElement;
      if (coverBox) {
        const coverAspect = isReemCookiesProject ? "aspect-square" : (isSamsuBrandProject ? "project-cover-natural-size" : (proj.coverAspect || "aspect-[3/4]"));
        coverBox.className = `rounded-[24px] overflow-hidden bg-[#E5E6E8] ${coverAspect} shadow-md border border-white/85 relative group`;
        let coverBackdrop = coverBox.querySelector(".project-cover-backdrop");
        if (!coverBackdrop) {
          coverBackdrop = document.createElement("img");
          coverBackdrop.className = "project-cover-backdrop";
          coverBackdrop.alt = "";
          coverBackdrop.setAttribute("aria-hidden", "true");
          coverBox.insertBefore(coverBackdrop, coverBox.firstChild);
        }
        coverBackdrop.src = __O(proj.imageUrl, 320);
        document.getElementById("modalProjectImage").classList.remove("object-cover");
        document.getElementById("modalProjectImage").classList.add("object-contain", "relative", "z-[1]");
      }
      document.getElementById("modalProjectImage").src = __O(proj.imageUrl);
      document.getElementById("modalProjectImage").alt = isAr ? proj.titleAr : proj.titleEn;
      document.getElementById("modalProjectImage").setAttribute("role", "button");
      document.getElementById("modalProjectImage").setAttribute("tabindex", "0");
      document.getElementById("modalProjectImage").setAttribute("aria-label", isAr ? `عرض الصورة بالحجم الكبير: ${proj.titleAr}` : `View larger image: ${proj.titleEn}`);
      document.getElementById("modalProjectLocationBadge").textContent = isAr ? (proj.locationAr || proj.location) : proj.location;
      document.getElementById("modalProjectCategory").textContent = isAr
        ? (proj.categoryAr || proj.categoryEn)
        : (proj.categoryEn || proj.categoryAr);
      document.getElementById("modalProjectYearPill").textContent = proj.year;
      document.getElementById("modalProjectSlugPill").textContent = `#project/${proj.id}`;
      document.getElementById("modalProjectTitle").textContent = isAr ? proj.titleAr : proj.titleEn;
      const projectSummary = isAr
        ? (proj.descriptionAr || proj.descriptionEn)
        : (proj.descriptionEn || proj.descriptionAr);
      document.getElementById("modalProjectDescription").textContent = projectSummary;
      const projectPdfs = getCmsProjectPdfFiles(proj);
      const projectPdfLink = document.getElementById("modalProjectPdfLink");
      const projectPdfUrl = projectPdfs[0]?.url || "";
      projectPdfLink.textContent = isAr ? "فتح ملف المشروع PDF ↗" : "Open project PDF ↗";
      projectPdfLink.classList.toggle("hidden", !projectPdfUrl);
      if (projectPdfUrl) projectPdfLink.href = projectPdfUrl;
      else projectPdfLink.removeAttribute("href");
      document.getElementById("metaClientLbl").textContent = isAr ? "العميل" : "Client";
      const client = isAr ? (proj.clientAr || proj.client || "") : (proj.client || proj.clientAr || "");
      document.getElementById("modalProjectClient").textContent = client;
      document.getElementById("projectClientMeta").classList.toggle("hidden", !client);
      document.getElementById("metaYearLbl").textContent = isAr ? "السنة والسوق" : "Year & Market";
      document.getElementById("modalProjectYear").textContent = [proj.year, isAr ? (proj.locationAr || proj.location) : proj.location].filter(Boolean).join(" • ");
      document.getElementById("metaRoleLbl").textContent = isAr ? "الدور" : "Role";
      document.getElementById("modalProjectRole").textContent = isAr ? (proj.roleAr || proj.roleEn || "") : (proj.roleEn || proj.roleAr || "");
      document.getElementById("projectRoleMeta").classList.toggle("hidden", !proj.roleEn && !proj.roleAr);
      document.getElementById("metaDeliverablesLbl").textContent = isAr ? "أبرز المخرجات" : "Key Deliverables";
      document.getElementById("modalProjectDeliverables").textContent = isAr
        ? (proj.deliverablesAr || proj.deliverablesEn || "")
        : (proj.deliverablesEn || proj.deliverablesAr || "");
      document.getElementById("metaToolsLbl").textContent = isAr ? "الأدوات وسير العمل" : "Tools & Pipeline";
      document.getElementById("modalProjectTools").innerHTML = (proj.tools || []).map((tool) => `
        <span class="rounded-full bg-white/80 px-3 py-1 text-[10px] font-semibold text-[#111214]">${escapeCmsHtml(tool)}</span>
      `).join("");
      document.getElementById("challengeHeading").textContent = isAr ? "التحدي ومتطلبات المشروع" : "Project Brief & Challenge";
      const challenge = isAr ? (proj.challengeAr || proj.challengeEn || "") : (proj.challengeEn || proj.challengeAr || "");
      document.getElementById("modalProjectChallenge").textContent = challenge;
      const hasDistinctChallenge = challenge && challenge !== projectSummary;
      document.getElementById("projectChallengeCard").classList.toggle("hidden", !hasDistinctChallenge);
      document.getElementById("solutionHeading").textContent = isAr ? "التوجه البصري والتنفيذ" : "Visual Direction & Execution";
      const solution = isAr ? (proj.solutionAr || proj.solutionEn || "") : (proj.solutionEn || proj.solutionAr || "");
      document.getElementById("modalProjectSolution").textContent = solution;
      document.getElementById("projectSolutionCard").classList.toggle("hidden", !solution);
      const outcomeCard = document.getElementById("projectOutcomeCard");
      const outcome = isAr
        ? (proj.outcomeAr || proj.outcomeEn || "")
        : (proj.outcomeEn || proj.outcomeAr || "");
      document.getElementById("outcomeHeading").textContent = isAr ? "النتيجة والأثر" : "Outcome & Impact";
      document.getElementById("modalProjectOutcome").textContent = outcome;
      outcomeCard.classList.toggle("hidden", !outcome);
      const projectPdfSection = document.getElementById("projectPdfSection");
      const projectPdfList = document.getElementById("projectPdfList");
      document.getElementById("projectPdfSubheading").textContent = isAr ? "ملفات المشروع" : "Project documents";
      document.getElementById("projectPdfHeading").textContent = isAr ? "ملفات PDF" : "PDF Documents";
      projectPdfSection.classList.toggle("hidden", projectPdfs.length === 0);
      projectPdfList.innerHTML = projectPdfs.map((pdf, index) => {
        const pdfUrl = escapeCmsHtml(pdf.url);
        const pdfName = escapeCmsHtml(pdf.name || `${isAr ? "ملف المشروع" : "Project PDF"} ${index + 1}`);
        const fileSize = Number(pdf.size) > 0
          ? `${(Number(pdf.size) / (1024 * 1024)).toFixed(1)} MB`
          : "";
        return `
          <article class="rounded-2xl border border-white/80 bg-white/55 p-4 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="min-w-0">
                <h4 class="truncate text-sm font-bold text-[#111214]" title="${pdfName}">${pdfName}</h4>
                ${fileSize ? `<p class="mt-1 text-[10px] text-[#5A5C60]">${fileSize}</p>` : ""}
              </div>
              <div class="flex shrink-0 flex-wrap gap-2">
                <button type="button" data-pdf-preview="${index}" aria-expanded="false" class="rounded-full bg-[#111214] px-4 py-2 text-[11px] font-semibold text-white transition hover:opacity-90">${isAr ? "معاينة داخل الصفحة" : "Preview here"}</button>
                <a href="${pdfUrl}" target="_blank" rel="noopener noreferrer" class="rounded-full bg-white/80 px-4 py-2 text-[11px] font-semibold text-[#111214] transition hover:bg-white">${isAr ? "فتح / تنزيل" : "Open / Download"} ↗</a>
              </div>
            </div>
            <div data-pdf-viewer="${index}" class="mt-4 hidden overflow-hidden rounded-xl border border-black/10 bg-white">
              <iframe title="${isAr ? "معاينة ملف PDF: " : "PDF preview: "}${pdfName}" data-pdf-src="${pdfUrl}#toolbar=1&navpanes=0&view=FitH" loading="lazy" class="h-[65vh] min-h-96 w-full" allow="fullscreen"></iframe>
            </div>
          </article>
        `;
      }).join("");
      projectPdfList.querySelectorAll("[data-pdf-preview]").forEach((button) => {
        button.addEventListener("click", () => {
          const index = button.dataset.pdfPreview;
          const viewer = projectPdfList.querySelector(`[data-pdf-viewer="${index}"]`);
          const iframe = viewer?.querySelector("iframe");
          const willOpen = viewer?.classList.contains("hidden");
          if (!viewer || !iframe) return;
          viewer.classList.toggle("hidden", !willOpen);
          button.setAttribute("aria-expanded", String(willOpen));
          button.textContent = willOpen
            ? (isAr ? "إخفاء المعاينة" : "Hide preview")
            : (isAr ? "معاينة داخل الصفحة" : "Preview here");
          if (willOpen && !iframe.src) iframe.src = iframe.dataset.pdfSrc;
        });
      });
      // New project grids use three columns; older published layouts remain unchanged.
      document.getElementById("gallerySubHeading").textContent = isAr ? "معرض صور المشروع" : "Project Gallery";
      document.getElementById("galleryHeading").textContent = isAr ? "لقطات ومخرجات المشروع" : "Project Visual Frames";
      document.getElementById("inquireProjectBtnLbl").textContent = isAr ? "اطلب مشروعاً مشابهاً" : "Request Similar Project";
      const galleryContainer = document.getElementById("modalProjectGallery");

      const activeBlocks = (Array.isArray(proj.mediaBlocks) && proj.mediaBlocks.length > 0)
        ? proj.mediaBlocks
        : (Array.isArray(proj.gallery) && proj.gallery.length > 0 ? proj.gallery : [proj.imageUrl]).map((imgSrc) => ({
            url: imgSrc,
            aspect: proj.galleryLayout === "grid" ? "aspect-[4/3]" : "aspect-[3/4]",
            captionEn: "",
            captionAr: ""
          }));

      const visibleBlocks = activeBlocks.filter((block) => typeof block?.url === "string" && block.url);
      const showNewProjectGrid = isReemCookiesProject || isSamsuBrandProject || proj.galleryLayout === "grid";
      if (showNewProjectGrid) {
        galleryContainer.className = "project-images-grid project-gallery-new-grid grid grid-cols-3 items-start gap-4";
        galleryContainer.classList.toggle("project-gallery-square", isReemCookiesProject);
        galleryContainer.removeAttribute("style");
        galleryContainer.innerHTML = visibleBlocks.map((block, index) => {
          const caption = isAr ? (block.captionAr || block.captionEn) : (block.captionEn || block.captionAr);
          const aspect = normalizeCmsMediaAspect(block.aspect || (proj.galleryLayout === "grid" ? "aspect-[4/3]" : "aspect-[3/4]"));
          const layout = normalizeCmsMediaLayout(block, index);
          const type = block.type || "image";
          const imageLabel = isAr ? "عرض الصورة بالحجم الكبير" : "View image at full size";
          const aspectClass = isReemCookiesProject
            ? "project-image-ratio-square"
            : isSamsuBrandProject || aspect === "aspect-auto"
              ? ""
              : ({
                  "aspect-[4/3]": "project-image-ratio-4-3",
                  "aspect-[9/16]": "project-image-ratio-story",
                  "aspect-video": "project-image-ratio-16-9",
                  "aspect-square": "project-image-ratio-square",
                  "aspect-[3/4]": "",
                  "aspect-[21/9]": "project-image-ratio-21-9"
                }[aspect] || "");
          const mediaMarkup = type === "video"
            ? `<video src="${escapeCmsHtml(block.url)}" class="project-media-content" controls playsinline preload="metadata" aria-label="${escapeCmsHtml(block.name || (isAr ? "فيديو المشروع" : "Project video"))}"></video>`
            : type === "pdf"
              ? `<iframe src="${escapeCmsHtml(block.url)}#toolbar=0&navpanes=0&view=FitH" class="project-media-content project-media-pdf" title="${escapeCmsHtml(block.name || (isAr ? "ملف PDF للمشروع" : "Project PDF"))}" loading="lazy"></iframe>`
              : `<img src="${escapeCmsHtml(__O(block.url))}" alt="${escapeCmsHtml(isAr ? proj.titleAr : proj.titleEn)} - ${index + 1}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async"${isSamsuBrandProject || aspect === "aspect-auto" ? "" : ` style="object-fit:${layout.fit};object-position:${layout.cropX}% ${layout.cropY}%;transform:scale(${layout.cropZoom})"`} />`;
          const naturalSizeClass = type === "image" && !isReemCookiesProject && (isSamsuBrandProject || aspect === "aspect-auto")
            ? " project-image-natural-size"
            : "";
          return `
            <figure class="project-image-item relative group ${aspectClass}${naturalSizeClass}${type === "image" ? " is-zoomable cursor-zoom-in" : ""}" ${type === "image" ? `data-gallery-image-index="${index}" role="button" tabindex="0" aria-label="${imageLabel} ${index + 1}"` : ""}>
              ${mediaMarkup}
              ${caption ? `<figcaption><span>0${index + 1}.</span>${escapeCmsHtml(caption)}</figcaption>` : ""}
            </figure>
          `;
        }).join("");
      } else if (proj.freeformGallery === true) {
        const galleryRows = Math.max(12, ...visibleBlocks.map((block, index) => {
          const layout = normalizeCmsMediaLayout(block, index);
          return Math.ceil(layout.y + layout.height);
        }));
        galleryContainer.className = "project-media-canvas";
        galleryContainer.style.setProperty("--project-gallery-rows", String(galleryRows));
        galleryContainer.style.aspectRatio = `12 / ${galleryRows}`;
        galleryContainer.innerHTML = visibleBlocks.map((block, index) => {
          const caption = isAr ? (block.captionAr || block.captionEn) : (block.captionEn || block.captionAr);
          const layout = normalizeCmsMediaLayout(block, index);
          const type = block.type || "image";
          const mediaMarkup = type === "video"
            ? `<video src="${escapeCmsHtml(block.url)}" class="project-media-content" controls playsinline preload="metadata" aria-label="${escapeCmsHtml(block.name || (isAr ? "فيديو المشروع" : "Project video"))}"></video>`
            : type === "pdf"
              ? `<iframe src="${escapeCmsHtml(block.url)}#toolbar=0&navpanes=0&view=FitH" class="project-media-content project-media-pdf" title="${escapeCmsHtml(block.name || (isAr ? "ملف PDF للمشروع" : "Project PDF"))}" loading="lazy"></iframe>`
              : `<img src="${escapeCmsHtml(__O(block.url))}" alt="${escapeCmsHtml(isAr ? proj.titleAr : proj.titleEn)} - ${index + 1}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async" style="object-fit:${layout.fit};object-position:${layout.cropX}% ${layout.cropY}%;transform:scale(${layout.cropZoom})" />`;
          return `
            <figure class="project-media-item group${type === "image" ? " is-zoomable" : ""}" ${type === "image" ? `data-gallery-image-index="${index}" role="button" tabindex="0" aria-label="${isAr ? "عرض الصورة بالحجم الكبير" : "View image at full size"} ${index + 1}"` : ""} style="left:${(layout.x / 12) * 100}%;top:${(layout.y / galleryRows) * 100}%;width:${(layout.width / 12) * 100}%;height:${(layout.height / galleryRows) * 100}%;z-index:${index + 1}">
              ${mediaMarkup}
              ${caption ? `<figcaption><span>0${index + 1}.</span>${escapeCmsHtml(caption)}</figcaption>` : ""}
            </figure>
          `;
        }).join("");
      } else {
        galleryContainer.className = "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 items-start gap-5";
        galleryContainer.removeAttribute("style");
        galleryContainer.innerHTML = visibleBlocks.map((block, index) => {
          const caption = isAr ? (block.captionAr || block.captionEn) : (block.captionEn || block.captionAr);
          const aspect = normalizeCmsMediaAspect(block.aspect);
          const imageClass = aspect === "aspect-auto" ? "w-full h-auto object-contain" : "w-full h-full object-cover";
          return `
            <figure class="min-w-0 flex flex-col overflow-hidden rounded-2xl bg-white/55 border border-white/85 shadow-sm group cursor-pointer" data-gallery-image-index="${index}" role="button" tabindex="0" aria-label="${isAr ? "عرض الصورة بالحجم الكبير" : "View image at full size"} ${index + 1}">
              <div class="overflow-hidden bg-[#E5E6E8] ${aspect} w-full">
                <img src="${escapeCmsHtml(__O(block.url))}" alt="${escapeCmsHtml(isAr ? proj.titleAr : proj.titleEn)} - ${index + 1}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async" class="${imageClass} transition-transform duration-500 group-hover:scale-[1.03]" />
              </div>
              ${caption ? `<figcaption class="border-t border-white/80 bg-white/75 px-4 py-3 text-xs font-medium leading-relaxed text-[#2A2C30] backdrop-blur-md"><span class="me-1.5 inline-block font-bold text-[#111214]">0${index + 1}.</span>${escapeCmsHtml(caption)}</figcaption>` : ""}
            </figure>
          `;
        }).join("");
      }
      galleryContainer.querySelectorAll("[data-gallery-image-index]").forEach((figure) => {
        const showFullImage = () => {
          const block = visibleBlocks[Number(figure.dataset.galleryImageIndex)];
          if (block) {
            const imageAlt = `${isAr ? (proj.titleAr || proj.titleEn) : (proj.titleEn || proj.titleAr)} - ${Number(figure.dataset.galleryImageIndex) + 1}`;
            openProjectImageLightbox(block.url, imageAlt);
          }
        };
        figure.addEventListener("click", showFullImage);
        figure.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showFullImage();
          }
        });
      });

      // Similar / Related Projects Suggestions (3 smart-matched projects + Cookie Interest Boost)
      const dominant = getDominantInterest();
      document.getElementById("relatedProjectsSub").textContent = dominant
        ? (isAr ? `مقترح بناءً على اهتمامك بـ ${getInterestDisplayName(dominant, true)}` : `Tailored to Your ${getInterestDisplayName(dominant, false)} Interest`)
        : (isAr ? "اكتشف المزيد" : "Explore More");
      document.getElementById("relatedProjectsHeading").textContent = isAr ? "قد يعجبك أيضًا" : "You May Also Like";
      document.getElementById("viewAllWorksBtnLbl").textContent = isAr ? "عرض كل المشاريع" : "View All Projects";

      const currentKeywords = `${proj.categoryEn} ${proj.location}`.toLowerCase().split(/[\s&,]+/);
      const relatedList = portfolioProjects
        .filter((p) => p.id !== proj.id)
        .map((candidate) => {
          const candText = `${candidate.categoryEn} ${candidate.location}`.toLowerCase();
          let score = getProjectMatchScore(candidate);
          currentKeywords.forEach((kw) => {
            if (kw.length > 2 && candText.includes(kw)) score += 2;
          });
          return { item: candidate, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((entry) => entry.item);

      const relatedGrid = document.getElementById("relatedProjectsGrid");
      if (relatedGrid) {
        relatedGrid.innerHTML = relatedList.map((rel) => {
          const relTitle = isAr ? rel.titleAr : rel.titleEn;
          const relCat = isAr ? rel.categoryAr : rel.categoryEn;
          const relLoc = isAr ? (rel.locationAr || rel.location) : rel.location;
          return `
            <article onclick="openProjectPage(${rel.id})" role="button" tabindex="0" class="ios-subcard rounded-2xl p-3.5 cursor-pointer group flex flex-col justify-between">
              <div>
                <div class="rounded-xl overflow-hidden bg-[#E5E6E8] aspect-[16/10] mb-3.5 relative border border-white/75">
                  <img src="${__O(rel.imageUrl, 640)}" alt="${relTitle}" loading="lazy" decoding="async" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span class="glass-pill absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-[#111214]">0${rel.id}</span>
                </div>
                <span class="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#5A5C60] mb-1">${relCat}</span>
                <h4 class="text-sm sm:text-base font-bold text-[#111214] group-hover:opacity-80 transition-opacity line-clamp-1">${relTitle}</h4>
              </div>
              <div class="mt-3 pt-2.5 border-t border-black/5 flex items-center justify-between text-[11px] font-medium text-[#5A5C60]">
                <span>${relLoc} • ${rel.year}</span>
                <span class="font-bold text-[#111214] group-hover:translate-x-0.5 transition-transform">${isAr ? "عرض ←" : "View →"}</span>
              </div>
            </article>
          `;
        }).join("");
      }
    }

    function navigateProjectModal(step) {
      const idx = portfolioProjects.findIndex((p) => p.id === activeProjectId);
      if (idx === -1) return;
      const nextIdx = (idx + step + portfolioProjects.length) % portfolioProjects.length;
      openProjectPage(portfolioProjects[nextIdx].id);
    }

    function closeProjectPage() {
      switchPage("home");
    }

    function openContactModal() {
      const modal = document.getElementById("contactModal");
      if (!modal) return;
      modal.classList.remove("hidden");
      requestAnimationFrame(() => modal.classList.remove("opacity-0"));
    }

    function closeContactModal() {
      const modal = document.getElementById("contactModal");
      if (!modal) return;
      modal.classList.add("opacity-0");
      setTimeout(() => modal.classList.add("hidden"), 250);
    }

    function applyLanguageUI() {
      const isAr = currentLang === "ar";
      document.documentElement.lang = isAr ? "ar" : "en";
      document.documentElement.dir = isAr ? "rtl" : "ltr";
      const projectView = document.getElementById("projectPageView");
      if (projectView && !projectView.classList.contains("hidden")) {
        const project = portfolioProjects.find((item) => item.id === activeProjectId);
        updatePageMetadata("project", project);
      } else {
        const currentPage = Object.entries({
          home: "homePortfolioView",
          resume: "resumeView",
          partners: "partnersView",
          blog: "blogView",
          about: "aboutView"
        }).find(([, elementId]) => !document.getElementById(elementId)?.classList.contains("hidden"))?.[0] || "home";
        updatePageMetadata(currentPage);
      }

      const langBtn = document.getElementById("langToggleBtn");
      if (langBtn) langBtn.textContent = isAr ? "EN" : "AR";

      const heroTitle = document.getElementById("heroEditorialTitle");
      const heroSub = document.getElementById("heroEditorialSubtitle");
      const contactLabel = document.getElementById("contactBtnLabel");
      const pdfLabel = document.getElementById("pdfBtnLabel");

      if (heroTitle) {
        const rawHeroTitle = isAr ? cmsConfig.heroTitleAr : cmsConfig.heroTitleEn;
        heroTitle.innerHTML = rawHeroTitle.replace(/\n/g, "<br />");
      }
      if (heroSub) {
        heroSub.textContent = isAr ? cmsConfig.heroSubAr : cmsConfig.heroSubEn;
      }
      if (contactLabel) contactLabel.textContent = isAr ? "تواصل الآن" : "Contact Now";
      const workCtaLabel = document.getElementById("heroWorkCtaLabel");
      if (workCtaLabel) workCtaLabel.textContent = isAr ? "شوف الأعمال" : "See the work";
      if (pdfLabel) pdfLabel.textContent = isAr ? "تحميل البورتفوليو PDF" : "Download PDF";
      document.getElementById("carouselPrevBtn")?.setAttribute("aria-label", isAr ? "المشروع السابق" : "Previous project");
      document.getElementById("carouselNextBtn")?.setAttribute("aria-label", isAr ? "المشروع التالي" : "Next project");
      updateCmsCoverPreviewCard();

      const navLabels = {
        home: isAr ? "الأعمال" : "All Work",
        resume: isAr ? "السيرة الذاتية" : "Resume",
        partners: isAr ? "الشركاء" : "Partners",
        blog: isAr ? "المدونة" : "Blog",
        about: isAr ? "من أنا" : "About me"
      };
      document.querySelectorAll(".nav-pill-btn").forEach((btn) => {
        const key = btn.getAttribute("data-page");
        if (navLabels[key]) btn.textContent = navLabels[key];
      });

      buildCarouselCards();
      updateCookieUI();
      renderResumeContent();
      renderPartnersContent();
      renderAboutContent();
      if (typeof window.renderBlogContent === "function") window.renderBlogContent();
      const activeProjectView = document.getElementById("projectPageView");
      if (activeProjectView && !activeProjectView.classList.contains("hidden")) {
        renderProjectPage(activeProjectId);
      }
    }

    // ==================== PDF EXPORT ====================
    async function exportPortfolioPDF() {
      if (!window.jspdf) {
        await loadOptionalScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
      }
      if (!window.jspdf) {
        throw new Error("The PDF export library did not initialize.");
      }
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 16;
      const contentW = pageW - margin * 2;
      let y = 0;

      const drawHeaderBanner = () => {
        doc.setFillColor(17, 18, 20);
        doc.rect(0, 0, pageW, 44, "F");

        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(20);
        doc.text("MOSTAFA KHALED", margin, 17);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(215, 217, 220);
        doc.text("Senior 2D & 3D Graphic Designer | Brand Identity, 3D Product & CGI", margin, 24);

        // Interactive Clickable Hyperlinks in Header
        doc.setFontSize(8.5);
        doc.setTextColor(147, 197, 253);
        const emailLabel = "Email: mkelwayzy@gmail.com";
        doc.textWithLink(emailLabel, margin, 34, { url: "mailto:mkelwayzy@gmail.com" });

        const waLabel = "WhatsApp: +20 100 277 9252";
        doc.textWithLink(waLabel, margin + 56, 34, { url: "https://wa.me/201002779252" });

        const beLabel = "Behance: behance.net/Mkelwayzy";
        doc.textWithLink(beLabel, margin + 114, 34, { url: "https://www.behance.net/Mkelwayzy" });

        y = 54;
      };

      const ensureSpace = (neededHeight) => {
        if (y + neededHeight > pageH - 16) {
          doc.addPage();
          y = 18;
        }
      };

      const drawSectionTitle = (title) => {
        ensureSpace(14);
        doc.setFillColor(235, 236, 238);
        doc.roundedRect(margin, y - 5, contentW, 8.5, 2, 2, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(17, 18, 20);
        doc.text(title.toUpperCase(), margin + 3, y + 0.8);
        y += 9;
      };

      // ==================== PAGE 1: EXECUTIVE CV ====================
      drawHeaderBanner();

      // Executive Summary
      drawSectionTitle("Executive Summary & Core Focus");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.2);
      doc.setTextColor(60, 62, 66);
      const summaryLines = doc.splitTextToSize(
        "Senior 2D & 3D Graphic Designer with 6+ years of extensive creative leadership across the Saudi Arabian and Egyptian markets. Specializing in strategic Brand Identity Systems, 3D Product Modeling, Photorealistic CGI Outdoor Visuals, Packaging, and Motion Graphics.",
        contentW
      );
      doc.text(summaryLines, margin, y);
      y += summaryLines.length * 4.6 + 4;

      // Key Metrics Bar
      ensureSpace(16);
      const kpis = [
        { val: "+06 Years", lbl: "Market Experience" },
        { val: "+180 Projects", lbl: "2D, 3D & CGI Delivered" },
        { val: "+09 Agencies", lbl: "KSA & Egypt Roles" },
        { val: "95% Craft", lbl: "Visual Precision" }
      ];
      const boxW = (contentW - 9) / 4;
      kpis.forEach((k, idx) => {
        const bx = margin + idx * (boxW + 3);
        doc.setDrawColor(215, 217, 220);
        doc.roundedRect(bx, y, boxW, 13, 2, 2, "S");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(17, 18, 20);
        doc.text(k.val, bx + 3, y + 5.5);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(95, 98, 102);
        doc.text(k.lbl, bx + 3, y + 10.5);
      });
      y += 20;

      // Professional Experience (All 9 Roles from Website)
      drawSectionTitle("Professional Experience (Saudi Arabia & Egypt)");
      experienceData.forEach((exp) => {
        const descLines = doc.splitTextToSize(exp.summaryEn, contentW - 4);
        const blockH = 11 + descLines.length * 4.1;
        ensureSpace(blockH);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(17, 18, 20);
        doc.text(`${exp.roleEn} — ${exp.company}`, margin, y);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(80, 82, 86);
        const rightTag = `${exp.locationEn} | ${exp.period}`;
        doc.text(rightTag, pageW - margin - doc.getTextWidth(rightTag), y);

        y += 4.5;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(65, 68, 72);
        doc.text(descLines, margin + 2, y);
        y += descLines.length * 4.1 + 3.5;
      });

      // Education & Core Expertise
      drawSectionTitle("Education & Core Expertise");
      ensureSpace(22);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(17, 18, 20);
      doc.text(`${educationData.degreeEn} — ${educationData.universityEn} (${educationData.period})`, margin, y);
      y += 5.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(60, 62, 66);
      const expertiseText = "Core Expertise: " + expertiseTags.map((t) => t.en).join("  •  ");
      const expTagLines = doc.splitTextToSize(expertiseText, contentW);
      doc.text(expTagLines, margin, y);
      y += expTagLines.length * 4.3 + 4;

      // Software Mastery with Visual Progress Bars
      drawSectionTitle("Software & Technical Mastery");
      softwareList.forEach((sw) => {
        ensureSpace(8);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(17, 18, 20);
        doc.text(`${sw.name} (${sw.roleEn})`, margin, y);

        const pctText = `${sw.level}%`;
        doc.text(pctText, pageW - margin - doc.getTextWidth(pctText), y);

        const barX = margin + 96;
        const barW = contentW - 110;
        doc.setFillColor(225, 227, 230);
        doc.roundedRect(barX, y - 3, barW, 2.8, 1, 1, "F");
        doc.setFillColor(17, 18, 20);
        doc.roundedRect(barX, y - 3, (barW * sw.level) / 100, 2.8, 1, 1, "F");
        y += 6.5;
      });

      // ==================== PORTFOLIO PROJECTS & CASE STUDIES ====================
      y += 3;
      drawSectionTitle("Selected Portfolio Works & Case Studies");
      portfolioProjects.forEach((proj, idx) => {
        const descLines = doc.splitTextToSize(proj.descriptionEn, contentW - 6);
        const delivLines = doc.splitTextToSize(`Deliverables: ${proj.deliverablesEn}`, contentW - 6);
        const cardH = 14 + descLines.length * 4 + delivLines.length * 3.8;
        ensureSpace(cardH + 3);

        doc.setDrawColor(210, 212, 215);
        doc.setFillColor(250, 250, 251);
        doc.roundedRect(margin, y - 4, contentW, cardH, 2.5, 2.5, "FD");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.8);
        doc.setTextColor(17, 18, 20);
        doc.text(`0${idx + 1}. ${proj.titleEn}`, margin + 3, y + 1);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(90, 92, 96);
        const meta = `${proj.categoryEn}  |  ${proj.client} (${proj.location}, ${proj.year})`;
        doc.text(meta, pageW - margin - 3 - doc.getTextWidth(meta), y + 1);

        y += 6;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.4);
        doc.setTextColor(55, 58, 62);
        doc.text(descLines, margin + 3, y);
        y += descLines.length * 4;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(17, 18, 20);
        doc.text(delivLines, margin + 3, y);
        y += delivLines.length * 3.8 + 5;
      });

      // ==================== STRATEGIC PARTNERS ====================
      drawSectionTitle("Partners of Success (Saudi Arabia & Regional)");
      partnersData.forEach((partner) => {
        const pDesc = doc.splitTextToSize(`${partner.name} (${partner.sectorLabelEn} — ${partner.countryEn}): ${partner.descEn}`, contentW - 2);
        ensureSpace(pDesc.length * 4.1 + 3);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.4);
        doc.setTextColor(50, 52, 56);
        doc.text(pDesc, margin, y);
        y += pDesc.length * 4.1 + 2.5;
      });

      // ==================== CLICKABLE CONTACT & PORTFOLIO FOOTER ====================
      ensureSpace(22);
      y += 4;
      doc.setFillColor(17, 18, 20);
      doc.roundedRect(margin, y, contentW, 18, 3, 3, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(255, 255, 255);
      doc.text("Direct Links & Full Interactive Showcase:", margin + 4, y + 6.5);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(147, 197, 253);
      doc.textWithLink("Behance Portfolio (behance.net/Mkelwayzy)", margin + 4, y + 13, { url: "https://www.behance.net/Mkelwayzy" });
      doc.textWithLink("WhatsApp Direct (+20 100 277 9252)", margin + 78, y + 13, { url: "https://wa.me/201002779252" });
      doc.textWithLink("Email (mkelwayzy@gmail.com)", margin + 134, y + 13, { url: "mailto:mkelwayzy@gmail.com" });

      // Page Numbers Footer on All Pages
      const totalPages = doc.internal.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(130, 132, 136);
        doc.text(`Mostafa Khaled — Executive CV & Portfolio 2026  |  Page ${p} of ${totalPages}`, margin, pageH - 7);
        doc.setTextColor(59, 130, 246);
        doc.textWithLink("behance.net/Mkelwayzy", pageW - margin - 34, pageH - 7, { url: "https://www.behance.net/Mkelwayzy" });
      }

      doc.save("Mostafa_Khaled_CV_&_Portfolio_2026.pdf");
    }

    // ==================== EVENT BINDINGS & ROUTING ====================
    window.PortfolioDataBridge = {
      getProjects: () => portfolioProjects,
      getConfig: () => cmsConfig,
      getLanguage: () => currentLang,
      openProject: (projectId) => openProjectPage(projectId),
      openContact: () => openContactModal(),
      switchPage: (pageName) => switchPage(pageName),
      getSupabase: () => supabaseClient,
      isAdmin: () => isAdminAuthenticated
    };

    document.addEventListener("DOMContentLoaded", () => {
      loadCmsLocalState();
      populateCmsProjectYearOptions();
      applyCmsThemeAndContact();

      // Load saved visitor cookie preferences if present
      const savedCookie = getBrowserCookie(COOKIE_KEY);
      if (savedCookie) {
        visitorCookieState = { ...visitorCookieState, ...savedCookie };
        const bestIdx = portfolioProjects.findIndex((p) => getProjectMatchScore(p) > 0);
        if (bestIdx !== -1) {
          virtualIndex = bestIdx;
          targetIndex = bestIdx;
        }
      }

      buildCarouselCards();
      updateCookieUI();
      requestAnimationFrame(renderCarouselFrame);

      // Cookie Card Event Listeners
      document.querySelectorAll(".interest-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          selectVisitorInterest(chip.getAttribute("data-interest"));
        });
      });

      const acceptCookiesBtn = document.getElementById("acceptCookiesBtn");
      const minimizeCookieCardBtn = document.getElementById("minimizeCookieCardBtn");

      if (acceptCookiesBtn) {
        acceptCookiesBtn.addEventListener("click", acceptAllSmartCookies);
      }
      if (minimizeCookieCardBtn) {
        minimizeCookieCardBtn.addEventListener("click", () => {
          visitorCookieState.dismissed = true;
          setBrowserCookie(COOKIE_KEY, visitorCookieState);
          updateCookieUI();
        });
      }

      const stage = document.getElementById("carouselStage");
      if (stage) {
        stage.addEventListener("mouseenter", () => { isStageHovered = true; });
        stage.addEventListener("mouseleave", () => { isStageHovered = false; isDragging = false; });
        stage.addEventListener("mousedown", (e) => {
          isDragging = true;
          dragMoved = false;
          dragStartX = e.clientX;
          dragStartY = e.clientY;
          dragStartTarget = targetIndex;
          const hitId = detectCardAtPoint(e.clientX, e.clientY);
          if (hitId !== null) pointerDownCardId = hitId;
        });
        window.addEventListener("mousemove", (e) => {
          if (!isDragging) return;
          const dx = e.clientX - dragStartX;
          const dy = e.clientY - dragStartY;
          if (Math.hypot(dx, dy) > 14) dragMoved = true;
          if (dragMoved) {
            targetIndex = dragStartTarget - dx * 0.0045;
          }
        });
        window.addEventListener("mouseup", (e) => {
          if (isDragging && !dragMoved) {
            const clickedId = pointerDownCardId !== null ? pointerDownCardId : detectCardAtPoint(e.clientX, e.clientY);
            pointerDownCardId = null;
            isDragging = false;
            if (clickedId !== null) {
              openProjectPage(clickedId);
              return;
            }
          }
          if (window.innerWidth <= 639 && dragMoved) targetIndex = Math.round(targetIndex);
          pointerDownCardId = null;
          isDragging = false;
          setTimeout(() => { dragMoved = false; }, 50);
        });
        stage.addEventListener("touchstart", (e) => {
          if (!e.touches[0]) return;
          isDragging = true;
          dragMoved = false;
          dragStartX = e.touches[0].clientX;
          dragStartY = e.touches[0].clientY;
          dragStartTarget = targetIndex;
          const hitId = detectCardAtPoint(e.touches[0].clientX, e.touches[0].clientY);
          if (hitId !== null) pointerDownCardId = hitId;
        }, { passive: true });
        stage.addEventListener("touchmove", (e) => {
          if (!isDragging || !e.touches[0]) return;
          const dx = e.touches[0].clientX - dragStartX;
          const dy = e.touches[0].clientY - dragStartY;
          if (Math.hypot(dx, dy) > 14) dragMoved = true;
          if (dragMoved) {
            targetIndex = dragStartTarget - dx * 0.0055;
          }
        }, { passive: true });
        stage.addEventListener("touchend", (e) => {
          if (isDragging && !dragMoved) {
            const touch = e.changedTouches && e.changedTouches[0];
            const tappedId = pointerDownCardId !== null
              ? pointerDownCardId
              : (touch ? detectCardAtPoint(touch.clientX, touch.clientY) : null);
            pointerDownCardId = null;
            isDragging = false;
            if (tappedId !== null) {
              openProjectPage(tappedId);
              return;
            }
          }
          if (window.innerWidth <= 639 && dragMoved) targetIndex = Math.round(targetIndex);
          pointerDownCardId = null;
          isDragging = false;
          setTimeout(() => { dragMoved = false; }, 50);
        });
      }

      document.getElementById("carouselPrevBtn")?.addEventListener("click", () => {
        targetIndex = Math.round(targetIndex) - 1;
      });
      document.getElementById("carouselNextBtn")?.addEventListener("click", () => {
        targetIndex = Math.round(targetIndex) + 1;
      });

      document.querySelectorAll(".nav-pill-btn").forEach((btn) => {
        btn.addEventListener("click", () => switchPage(btn.getAttribute("data-page")));
      });

      const headerLogo = document.getElementById("headerLogoLink");
      if (headerLogo) {
        headerLogo.addEventListener("click", (e) => {
          e.preventDefault();
          switchPage("home");
        });
      }

      const langToggle = document.getElementById("langToggleBtn");
      if (langToggle) {
        langToggle.addEventListener("click", () => {
          currentLang = currentLang === "en" ? "ar" : "en";
          applyLanguageUI();
        });
      }

      const heroWorkCta = document.getElementById("heroWorkCta");
      if (heroWorkCta && !heroWorkCta.dataset.wired) {
        heroWorkCta.dataset.wired = "1";
        heroWorkCta.addEventListener("click", () => {
          // Wide screens show the ribbon on the first screen but nothing to click, so the
          // button opens the first work. On phones it scrolls to the list, as before.
          const wide = window.matchMedia("(min-width: 640px)").matches;
          const first = wide && portfolioProjects && portfolioProjects[0];
          if (first) {
            gcEvent("work-cta");
            openProjectPage(first.id);
            return;
          }
          const feed = document.getElementById("mobileFeed");
          if (!feed) return;
          // Land the feed just below the fixed header, so the chip row stays fully visible.
          const header = document.querySelector("header.fixed") || document.querySelector("header");
          const headerH = header ? Math.round(header.getBoundingClientRect().height) : 64;
          const target = feed.getBoundingClientRect().top + window.scrollY - headerH - 8;
          window.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
        });
      }
      const contactBtn = document.getElementById("contactNowBtn");
      const headerAccountBtn = document.getElementById("headerAccountBtn");
      const closeContactBtn = document.getElementById("closeContactModalBtn");
      const closeProjectBtn = document.getElementById("closeProjectPageBtn");
      const pdfBtn = document.getElementById("downloadPdfBtn");
      const projectCoverImage = document.getElementById("modalProjectImage");
      const projectImageLightbox = document.getElementById("projectImageLightbox");
      const closeProjectImageLightboxBtn = document.getElementById("closeProjectImageLightboxBtn");

      if (contactBtn) contactBtn.addEventListener("click", () => {
        if (window.openProjectContactForm) window.openProjectContactForm();
        else openContactModal();
      });
      if (headerAccountBtn) {
        headerAccountBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          openAdminLoginModal();
        });
      }
      if (closeContactBtn) closeContactBtn.addEventListener("click", closeContactModal);
      if (closeProjectBtn) closeProjectBtn.addEventListener("click", closeProjectPage);
      if (pdfBtn) {
        pdfBtn.addEventListener("click", () => {
          gcEvent("pdf-download");
          exportPortfolioPDF().catch((error) => {
            console.error("Unable to export the portfolio PDF.", error);
            openContactModal();
          });
        });
      }
      if (projectCoverImage) {
        projectCoverImage.classList.add("cursor-zoom-in");
        projectCoverImage.addEventListener("click", () => openProjectImageLightbox(projectCoverImage.src, projectCoverImage.alt));
        projectCoverImage.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openProjectImageLightbox(projectCoverImage.src, projectCoverImage.alt);
          }
        });
      }
      if (closeProjectImageLightboxBtn) closeProjectImageLightboxBtn.addEventListener("click", closeProjectImageLightbox);
      if (projectImageLightbox) {
        projectImageLightbox.addEventListener("click", (event) => {
          if (event.target === projectImageLightbox) closeProjectImageLightbox();
        });
      }
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeProjectImageLightbox();
      });

      // ==================== ADMIN LOGIN & CMS EVENT WIRING ====================
      const closeAdminLoginBtn = document.getElementById("closeAdminLoginBtn");
      if (closeAdminLoginBtn) closeAdminLoginBtn.addEventListener("click", closeAdminLoginModal);

      const finishAdminLogin = async (user, errEl) => {
          try {
            if (!await isSupabaseAdmin(user.id)) {
              const { error: signOutError } = await supabaseClient.auth.signOut();
              if (signOutError) console.error("Unable to clear a non-admin Supabase session.", signOutError);
              if (errEl) {
                errEl.textContent = "This account is not authorized to manage the portfolio.";
                errEl.classList.remove("hidden");
              }
              return;
            }
            isAdminAuthenticated = true;
            if (errEl) errEl.classList.add("hidden");
            const remoteContentLoaded = await loadCmsState();
            if (remoteContentLoaded && !cmsRemoteStateExists && await saveCmsState()) {
              showCmsToast("Your current portfolio content was published to Supabase.");
            }
            applyCmsThemeAndContact();
            closeAdminLoginModal();
            if (adminLoginForm) adminLoginForm.reset();
            switchPage("admin");
          } catch (verificationError) {
            console.error("Unable to verify Supabase administrator access.", verificationError);
            try {
              const { error: signOutError } = await supabaseClient.auth.signOut();
              if (signOutError) console.error("Unable to clear an unverified Supabase session.", signOutError);
            } catch (signOutError) {
              console.error("Unable to clear an unverified Supabase session.", signOutError);
            }
            if (errEl) {
              errEl.textContent = verificationError?.code === "PGRST205"
                ? "Supabase tables are missing. Run supabase/setup.sql in this project's SQL Editor, then add your account to portfolio_admins."
                : `Admin access could not be verified: ${verificationError?.message || "Check the Supabase database setup."}`;
              errEl.classList.remove("hidden");
            }
          }
      };
      window.__mkAdminHooks = { client: () => supabaseClient, init: () => initializeSupabaseClient(), finish: finishAdminLogin, isAdmin: () => isAdminAuthenticated };

      const adminLoginForm = document.getElementById("adminLoginForm");
      if (adminLoginForm) {
        adminLoginForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const email = document.getElementById("adminLoginEmail").value.trim();
          const password = document.getElementById("adminLoginPassword").value;
          const errEl = document.getElementById("adminLoginError");
          if (!supabaseClient) {
            try {
              await initializeSupabaseClient();
            } catch (error) {
              console.error("Unable to initialize Supabase for administrator sign-in.", error);
              if (errEl) {
                errEl.textContent = "Supabase is unavailable. Check your connection and try again.";
                errEl.classList.remove("hidden");
              }
              return;
            }
          }
          let data;
          let error;
          try {
            ({ data, error } = await supabaseClient.auth.signInWithPassword({ email, password }));
          } catch (signInError) {
            console.error("Unable to reach Supabase Auth.", signInError);
            if (errEl) {
              errEl.textContent = "Unable to reach the sign-in service. Check your connection and try again.";
              errEl.classList.remove("hidden");
            }
            return;
          }
          if (error) {
            console.error("Supabase rejected the administrator sign-in.", error);
            if (errEl) {
              errEl.textContent = `Sign-in failed: ${error.message || "Check your email and password."}`;
              errEl.classList.remove("hidden");
            }
            return;
          }
          await finishAdminLogin(data.user, errEl);
        });
      }

      const cmsProjectSearch = document.getElementById("cmsProjectSearch");
      if (cmsProjectSearch) cmsProjectSearch.addEventListener("input", filterCmsProjectList);

      // CMS Tabs Switching
      document.querySelectorAll(".cms-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetTab = btn.getAttribute("data-cms-tab");
          document.querySelectorAll(".cms-tab-btn").forEach((b) => {
            b.classList.remove("active", "bg-obsidian", "text-white", "font-bold");
            b.classList.add("text-slateText", "font-semibold");
            b.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("active", "bg-obsidian", "text-white", "font-bold");
          btn.classList.remove("text-slateText", "font-semibold");
          btn.setAttribute("aria-pressed", "true");

          document.querySelectorAll(".cms-tab-panel").forEach((panel) => panel.classList.add("hidden"));
          const activePanel = document.getElementById(`cmsTab${targetTab.charAt(0).toUpperCase() + targetTab.slice(1)}`);
          if (activePanel) activePanel.classList.remove("hidden");
          if (targetTab === "marketing") {
            renderCmsMarketingProjects();
            renderCmsMarketingPreview();
          }
        });
      });

      renderCmsMarketingTemplateOptions();

      document.querySelectorAll("[data-marketing-format]").forEach((button) => {
        button.addEventListener("click", () => {
          cmsMarketingFormat = button.dataset.marketingFormat;
          document.querySelectorAll("[data-marketing-format]").forEach((formatButton) => {
            formatButton.classList.toggle("active", formatButton === button);
            formatButton.setAttribute("aria-pressed", String(formatButton === button));
          });
          renderCmsMarketingPreview();
        });
      });

      const marketingDownloadButton = document.getElementById("cmsMarketingDownloadBtn");
      if (marketingDownloadButton) {
        marketingDownloadButton.addEventListener("click", () => {
          const canvas = document.getElementById("cmsMarketingCanvas");
          const status = document.getElementById("cmsMarketingStatus");
          if (!canvas || marketingDownloadButton.disabled) return;
          marketingDownloadButton.disabled = true;
          const handleDownloadError = (message) => {
            if (status) {
              status.textContent = message;
              status.classList.remove("hidden");
            }
            marketingDownloadButton.disabled = false;
          };
          try {
            canvas.toBlob((blob) => {
              if (!blob) {
                handleDownloadError("The PNG could not be created. Reload the preview and try again.");
                return;
              }
              const project = portfolioProjects.find((item) => item.id === cmsMarketingProjectId) || portfolioProjects[0];
              const safeTitle = (project?.titleEn || "project").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
              const link = document.createElement("a");
              const objectUrl = URL.createObjectURL(blob);
              link.href = objectUrl;
              link.download = `${safeTitle || "project"}-${cmsMarketingTemplate}-${cmsMarketingFormat}.png`;
              link.click();
              window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
              marketingDownloadButton.disabled = false;
            }, "image/png");
          } catch (error) {
            console.error("Unable to export the social media PNG.", error);
            handleDownloadError(`PNG export failed: ${error.message || "The canvas may contain an image that does not allow cross-origin export."}`);
          }
        });
      }

      // Project Image File Upload to Data URL
      const projImgFile = document.getElementById("cmsProjImgFile");
      if (projImgFile) {
        projImgFile.addEventListener("change", async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const readVersion = ++cmsCoverReadVersion;
          if (!validateCmsImageFile(file)) {
            cmsCoverReadPending = false;
            document.getElementById("cmsProjCoverReadProgress").classList.add("hidden");
            e.target.value = "";
            return;
          }
          cmsCoverReadPending = true;
          updateCmsCoverReadProgress(0);
          try {
            const imageUrl = await readCmsFileAsDataUrl(file, (percent) => updateCmsCoverReadProgress(percent));
            if (readVersion !== cmsCoverReadVersion) return;
            setCmsProjectCoverImage(imageUrl);
            updateCmsCoverReadProgress(100, "Cover image ready.");
          } catch (error) {
            if (readVersion !== cmsCoverReadVersion) return;
            console.error("Unable to read the project cover image.", error);
            showCmsToast(error.message || "Unable to read the selected cover image.");
          } finally {
            if (readVersion === cmsCoverReadVersion) {
              cmsCoverReadPending = false;
              document.getElementById("cmsProjCoverReadProgress").classList.add("hidden");
              e.target.value = "";
            }
          }
        });
      }

      ["cmsProjTitleEn", "cmsProjTitleAr", "cmsProjDeliverables", "cmsProjCountry"].forEach((id) => {
        const field = document.getElementById(id);
        field?.addEventListener("input", updateCmsCoverPreviewCard);
        field?.addEventListener("change", updateCmsCoverPreviewCard);
      });
      document.getElementById("cmsProjCoverAspect")?.addEventListener("change", updateCmsCoverPreviewCard);
      updateCmsCoverPreviewCard();

      document.querySelectorAll("[data-cms-media-layout]").forEach((button) => {
        button.addEventListener("click", () => {
          if (document.getElementById("cmsEditProjectId")?.value) return;
          cmsDraftFreeformGallery = button.dataset.cmsMediaLayout === "freeform";
          cmsActiveCropUid = "";
          updateCmsMediaEditorDescription();
          renderCmsMediaBlocksEditor();
        });
      });

      const projPdfFile = document.getElementById("cmsProjPdfFile");
      if (projPdfFile) {
        projPdfFile.addEventListener("change", (event) => {
          const files = Array.from(event.target.files || []);
          files.forEach((file) => {
            if (!validateCmsPdfFile(file)) return;
            cmsDraftPdfs.push({
              file,
              path: `${window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}.pdf`,
              name: file.name,
              size: file.size
            });
          });
          renderCmsProjectPdfs();
          event.target.value = "";
        });
      }
      document.getElementById("cmsPublishProjectPdfsBtn")?.addEventListener("click", publishCmsProjectPdfs);
      document.getElementById("cmsMediaImportButton")?.addEventListener("click", () => {
        document.getElementById("cmsBatchImagesInput")?.click();
      });
      bindCmsMediaAlignToolbar();

      // Read multiple selected images and show a large preview for each one.
      const batchImagesInput = document.getElementById("cmsBatchImagesInput");
      if (batchImagesInput) {
        batchImagesInput.addEventListener("change", (e) => {
          const files = Array.from(e.target.files || []);
          if (!files.length) return;
          files.forEach((file) => {
            const type = validateCmsCanvasMediaFile(file);
            if (!type) return;
            if (!cmsDraftFreeformGallery && type !== "image") {
              showCmsToast("Videos and PDFs can only be added to new projects in the freeform canvas.");
              return;
            }
            const block = createDefaultMediaBlock("", "", "", cmsDraftBlocks.length, type);
            if (type !== "image") {
              block.file = file;
              block.name = file.name;
              block.path = getCmsCanvasMediaPath(file, type);
              block.previewUrl = URL.createObjectURL(file);
              cmsDraftBlocks.push(block);
              cmsDraftGalleryChanged = true;
              renderCmsMediaBlocksEditor();
              return;
            }
            block.readProgress = 0;
            cmsDraftBlocks.push(block);
            renderCmsMediaBlocksEditor();
            readCmsFileAsDataUrl(file, (percent) => {
              block.readProgress = percent;
              updateCmsMediaBlockReadProgress(block.uid, percent);
            }).then((dataUrl) => {
              block.url = dataUrl;
              delete block.readProgress;
              cmsDraftGalleryChanged = true;
              renderCmsMediaBlocksEditor();
            }).catch((error) => {
              cmsDraftBlocks = cmsDraftBlocks.filter((item) => item.uid !== block.uid);
              renderCmsMediaBlocksEditor();
              console.error(`Unable to read project image "${file.name}".`, error);
              showCmsToast(`Unable to read "${file.name}": ${error.message || "image file error."}`);
            });
          });
          e.target.value = "";
        });
      }

      // Publish or Update Precision Project
      const cmsProjectForm = document.getElementById("cmsProjectForm");
      if (cmsProjectForm) {
        const aiDraftButton = document.getElementById("cmsProjectAiDraftBtn");
        const aiNarrativeInput = document.getElementById("cmsProjectNarrative");
        const aiConsentInput = document.getElementById("cmsProjectAiConsent");
        const aiStatus = document.getElementById("cmsProjectAiStatus");

        if (aiDraftButton && aiNarrativeInput && aiConsentInput && aiStatus) {
          aiDraftButton.addEventListener("click", async () => {
            const narrative = aiNarrativeInput.value.trim();
            if (!narrative) {
              aiStatus.textContent = "اكتب وصف المشروع أولًا.";
              return;
            }
            if (narrative.length > 5000) {
              aiStatus.textContent = "اختصر الوصف إلى 5000 حرف أو أقل.";
              return;
            }
            if (!aiConsentInput.checked) {
              aiStatus.textContent = "وافق على إرسال النص إلى Google قبل إنشاء المسودة.";
              return;
            }
            if (!supabaseClient || !isAdminAuthenticated) {
              aiStatus.textContent = "سجّل الدخول بحساب المشرف لاستخدام المساعد.";
              return;
            }

            const existingDraft = [
              "cmsProjTitleEn",
              "cmsProjTitleAr",
              "cmsProjCountry",
              "cmsProjCategoryEn",
              "cmsProjCategoryAr",
              "cmsProjSummaryEn",
              "cmsProjSummaryAr",
              "cmsProjDescEn",
              "cmsProjDescAr",
              "cmsProjDeliverables",
              "cmsProjDeliverablesAr"
            ].some((id) => document.getElementById(id).value.trim())
              || (document.getElementById("cmsProjYear").value && document.getElementById("cmsProjYear").value !== String(new Date().getFullYear()))
              || getSelectedCmsProjectTools().length > 0;
            if (existingDraft && !window.confirm("سيستبدل المساعد العنوان والملخص والتحدي والتصنيف والمخرجات والدولة والسنة والبرامج، ولن يغيّر بيانات العميل والدور والحل والنتيجة أو الصور وملفات PDF. هل تريد المتابعة؟")) {
              return;
            }

            aiDraftButton.disabled = true;
            aiDraftButton.textContent = "جارٍ ترتيب بيانات المشروع…";
            aiStatus.textContent = "جارٍ إرسال الوصف إلى Gemini لإنشاء مسودة…";
            try {
              const { data, error } = await supabaseClient.functions.invoke("draft-project", {
                body: { narrative }
              });
              if (error) {
                let errorCode = "";
                if (typeof error.context?.json === "function") {
                  try {
                    errorCode = (await error.context.json())?.error || "";
                  } catch (bodyError) {
                    console.warn("Unable to read the project assistant error response.", bodyError);
                  }
                }
                const errorMessages = {
                  AI_NOT_CONFIGURED: "لم يتم إعداد مفتاح Gemini في إعدادات Supabase بعد.",
                    FREE_QUOTA_EXCEEDED: "انتهت الحصة المجانية مؤقتًا. انتظر تجددها ثم حاول مرة أخرى؛ لن يغيّر التطبيق الموديل أو يعيد المحاولة تلقائيًا.",
                  NOT_ADMIN: "هذا الحساب غير مصرح له باستخدام مساعد المشاريع.",
                  UNAUTHORIZED: "انتهت جلسة المشرف. سجّل الدخول مرة أخرى.",
                  ADMIN_CHECK_FAILED: "تعذر التحقق من صلاحيات المشرف. راجع إعداد قاعدة البيانات ثم حاول مجددًا.",
                  INVALID_REQUEST: "الوصف غير صالح أو أطول من الحد المسموح.",
                  MODEL_NOT_AVAILABLE: "موديل Gemini المجاني غير متاح حاليًا لهذا الحساب.",
                  MODEL_REQUEST_FAILED: "تعذر على Gemini إنشاء المسودة. حاول مرة أخرى لاحقًا.",
                  INVALID_MODEL_OUTPUT: "لم يُرجع Gemini بيانات منظمة صالحة. حاول مرة أخرى."
                };
                throw new Error(errorMessages[errorCode] || error.message || "تعذر الاتصال بمساعد المشاريع.");
              }

              const draft = data?.project;
              const requiredTextFields = ["titleEn", "deliverables", "descriptionEn"];
              const optionalTextFields = ["titleAr", "descriptionAr"];
              if (!draft || requiredTextFields.some((field) => typeof draft[field] !== "string")) {
                throw new Error("استجابة المساعد غير مكتملة. حاول مرة أخرى.");
              }
              if (optionalTextFields.some((field) => field in draft && typeof draft[field] !== "string")) {
                throw new Error("استجابة المساعد غير مكتملة. حاول مرة أخرى.");
              }
              const validCountries = new Set(CMS_PROJECT_COUNTRIES.map((country) => country.value));
              if (draft.country !== "" && !validCountries.has(draft.country)) {
                throw new Error("أعاد المساعد دولة خارج الاختيارات المتاحة؛ لم يتم تغيير النموذج.");
              }
              const validYears = new Set(Array.from(document.getElementById("cmsProjYear").options, (option) => option.value));
              if (typeof draft.year !== "string" || (draft.year !== "" && !validYears.has(draft.year))) {
                throw new Error("أعاد المساعد سنة غير متاحة؛ لم يتم تغيير النموذج.");
              }
              const validTools = new Set(Array.from(document.querySelectorAll('input[name="cmsProjTools"]'), (checkbox) => checkbox.value));
              if (!Array.isArray(draft.tools) || draft.tools.some((tool) => !validTools.has(tool))) {
                throw new Error("أعاد المساعد برنامجًا خارج الاختيارات المتاحة؛ لم يتم تغيير النموذج.");
              }

              document.getElementById("cmsProjTitleEn").value = draft.titleEn;
              document.getElementById("cmsProjTitleAr").value = draft.titleAr || draft.titleEn;
              document.getElementById("cmsProjCountry").value = draft.country;
              document.getElementById("cmsProjYear").value = draft.year;
              document.getElementById("cmsProjSummaryEn").value = draft.descriptionEn;
              document.getElementById("cmsProjSummaryAr").value = draft.descriptionAr || draft.descriptionEn;
              document.getElementById("cmsProjDescEn").value = draft.descriptionEn;
              document.getElementById("cmsProjDescAr").value = draft.descriptionAr || draft.descriptionEn;
              document.getElementById("cmsProjDeliverables").value = draft.deliverables;
              document.getElementById("cmsProjDeliverablesAr").value = draft.deliverables;
              const primaryDeliverable = draft.deliverables.split(/[,،;]/, 1)[0].trim();
              document.getElementById("cmsProjCategoryEn").value = primaryDeliverable;
              document.getElementById("cmsProjCategoryAr").value = primaryDeliverable;
              setCmsProjectTools(draft.tools);
              updateCmsCoverPreviewCard();
              aiStatus.textContent = "تم ملء المسودة. راجع العنوان والوصف والدولة والسنة والبرامج قبل النشر.";
            } catch (error) {
              console.error("Unable to draft project fields with Gemini.", error);
              aiStatus.textContent = error.message || "حدث خطأ أثناء إنشاء المسودة.";
            } finally {
              aiConsentInput.checked = false;
              aiDraftButton.disabled = false;
              aiDraftButton.textContent = "رتّب بيانات المشروع بالذكاء الاصطناعي";
            }
          });
        }

        cmsProjectForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          setCmsProjectPublishStatus("");
          if (cmsCoverReadPending || cmsDraftBlocks.some((block) => !block.url && !(block.file instanceof File))) {
            showCmsToast("Wait for all selected project media to finish loading before publishing.");
            return;
          }
          const editId = document.getElementById("cmsEditProjectId").value;
          const toolsArr = getSelectedCmsProjectTools();
          const imgUrl = document.getElementById("cmsProjImgUrl").value.trim();
          const projectCountry = CMS_PROJECT_COUNTRIES.find((country) => country.value === document.getElementById("cmsProjCountry").value);
          if (!projectCountry) {
            showCmsToast("Choose a country from the available options.");
            return;
          }
          const editIndex = editId ? portfolioProjects.findIndex((project) => project.id === Number(editId)) : -1;
          if (editId && editIndex === -1) {
            showCmsToast("The selected project record no longer exists. Refresh the project list and try again.");
            return;
          }
          if (editId && portfolioProjects.some((project, index) => index !== editIndex && project.id === Number(editId))) {
            showCmsToast("This project ID is shared by multiple records. Reload the page to repair the duplicates first.");
            return;
          }
          if (!imgUrl) {
            showCmsToast("Select a cover image before publishing the project.");
            return;
          }
          const preserveExistingGallery = Boolean(editId && !cmsDraftGalleryChanged);
          const existingProject = editId ? portfolioProjects[editIndex] : null;

          const submitButton = document.getElementById("cmsProjectSubmitBtn");
          const submitButtonLabel = submitButton.textContent;
          submitButton.disabled = true;
          submitButton.textContent = "Uploading project media…";
          setCmsProjectPublishStatus("pending", "Publishing project and files…");
          cmsProjectPdfUploadActive = true;
          renderCmsProjectPdfs();
          const pendingCanvasFiles = cmsDraftBlocks.filter((block) => block.file instanceof File);
          const pendingPdfs = cmsDraftPdfs.filter((pdf) => pdf.file instanceof File);
          const totalUploadBytes = [...pendingCanvasFiles.map((block) => block.file), ...pendingPdfs.map((pdf) => pdf.file)]
            .reduce((total, file) => total + file.size, 0);
          let completedUploadBytes = 0;
          const projectPdfFiles = [];
          try {
            for (const block of pendingCanvasFiles) {
              const url = await uploadCmsResumableFile(block.file, block.path, (loaded) => {
                updateCmsProjectUploadProgress({
                  loaded: completedUploadBytes + loaded,
                  total: totalUploadBytes,
                  fileIndex: pendingCanvasFiles.indexOf(block) + 1,
                  fileCount: pendingCanvasFiles.length + pendingPdfs.length
                });
              });
              completedUploadBytes += block.file.size;
              block.url = url;
              delete block.file;
              if (block.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(block.previewUrl);
              delete block.previewUrl;
              renderCmsMediaBlocksEditor();
            }
            for (const pdf of cmsDraftPdfs) {
              if (!(pdf.file instanceof File)) {
                if (pdf.url) projectPdfFiles.push({ name: pdf.name, url: pdf.url, size: Number(pdf.size) || 0 });
                continue;
              }
              const url = await uploadCmsPdfFile(pdf.file, pdf.path, (loaded, total) => {
                updateCmsProjectUploadProgress({
                  loaded: completedUploadBytes + loaded,
                  total: totalUploadBytes,
                  fileIndex: pendingCanvasFiles.length + pendingPdfs.indexOf(pdf) + 1,
                  fileCount: pendingCanvasFiles.length + pendingPdfs.length
                });
              });
              completedUploadBytes += pdf.file.size;
              const uploadedPdf = { name: pdf.name, url, size: pdf.file.size };
              projectPdfFiles.push(uploadedPdf);
              cmsDraftPdfs[cmsDraftPdfs.indexOf(pdf)] = { ...uploadedPdf, pending: true };
              renderCmsProjectPdfs();
            }
            if (totalUploadBytes) {
              updateCmsProjectUploadProgress({
                loaded: totalUploadBytes,
                total: totalUploadBytes,
                fileIndex: pendingCanvasFiles.length + pendingPdfs.length,
                fileCount: pendingCanvasFiles.length + pendingPdfs.length,
                saving: true
              });
            }
          } catch (error) {
            console.error("Unable to upload project media files.", error);
            const errorMessage = getCmsErrorMessage(error, "Unable to upload project media files.");
            setCmsProjectPublishStatus("error", `Project was not published: ${errorMessage}`);
            showCmsToast(errorMessage);
            cmsProjectPdfUploadActive = false;
            renderCmsProjectPdfs();
            submitButton.disabled = false;
            submitButton.textContent = submitButtonLabel;
            resetCmsProjectUploadProgress();
            return;
          }

          const validMediaBlocks = cmsDraftBlocks
            .filter((block) => block.url && block.url.trim() !== "")
            .map((block, index) => {
              const savedBlock = { ...block };
              delete savedBlock.file;
              delete savedBlock.path;
              delete savedBlock.previewUrl;
              delete savedBlock.readProgress;
              return {
                ...savedBlock,
                url: block.url.trim(),
                type: ["image", "video", "pdf"].includes(block.type) ? block.type : "image",
                aspect: normalizeCmsMediaAspect(block.aspect),
                ...(cmsDraftFreeformGallery ? normalizeCmsMediaLayout(block, index) : {}),
                captionEn: block.captionEn || "",
                captionAr: block.captionAr || ""
              };
            });
          const galleryUrls = preserveExistingGallery
            ? (existingProject.gallery || [])
            : (validMediaBlocks.length > 0 ? validMediaBlocks.filter((block) => block.type === "image").map((block) => block.url) : [imgUrl]);
          const mediaBlocks = preserveExistingGallery ? existingProject.mediaBlocks : validMediaBlocks;

          const summaryEn = document.getElementById("cmsProjSummaryEn").value.trim();
          const summaryAr = document.getElementById("cmsProjSummaryAr").value.trim() || summaryEn;
          const challengeEn = document.getElementById("cmsProjDescEn").value.trim();
          const challengeAr = document.getElementById("cmsProjDescAr").value.trim() || challengeEn;
          const deliverables = document.getElementById("cmsProjDeliverables").value.trim();
          const deliverablesAr = document.getElementById("cmsProjDeliverablesAr").value.trim() || deliverables;
          const primaryDeliverable = deliverables.split(/[,،;]/, 1)[0].trim();
          const titleEn = document.getElementById("cmsProjTitleEn").value.trim();
          const titleAr = document.getElementById("cmsProjTitleAr").value.trim() || titleEn;
          const categoryEn = document.getElementById("cmsProjCategoryEn").value.trim() || primaryDeliverable || "Project";
          const categoryAr = document.getElementById("cmsProjCategoryAr").value.trim() || categoryEn || "مشروع";

          const projectPayload = {
            titleEn,
            titleAr,
            client: document.getElementById("cmsProjClientEn").value.trim(),
            clientAr: document.getElementById("cmsProjClientAr").value.trim(),
            categoryEn,
            categoryAr,
            year: document.getElementById("cmsProjYear").value.trim(),
            location: projectCountry.value,
            locationAr: projectCountry.arabic,
            roleEn: document.getElementById("cmsProjRoleEn").value.trim(),
            roleAr: document.getElementById("cmsProjRoleAr").value.trim(),
            tools: toolsArr,
            deliverablesEn: deliverables,
            deliverablesAr,
            descriptionEn: summaryEn,
            descriptionAr: summaryAr,
            challengeEn,
            challengeAr,
            solutionEn: document.getElementById("cmsProjSolutionEn").value.trim(),
            solutionAr: document.getElementById("cmsProjSolutionAr").value.trim(),
            outcomeEn: document.getElementById("cmsProjOutcomeEn").value.trim(),
            outcomeAr: document.getElementById("cmsProjOutcomeAr").value.trim(),
            pdfFiles: projectPdfFiles,
            pdfUrl: projectPdfFiles[0]?.url || "",
            imageUrl: imgUrl,
            coverAspect: document.getElementById("cmsProjCoverAspect").value || "aspect-[3/4]",
            mediaBlocks,
            gallery: galleryUrls,
            ...(editId
              ? (existingProject.galleryLayout ? { galleryLayout: existingProject.galleryLayout } : {})
              : { galleryLayout: cmsDraftFreeformGallery ? "freeform" : "grid" }),
            ...(cmsDraftFreeformGallery ? { freeformGallery: true } : {})
          };
          const successMessage = editId
            ? "Project and files updated."
            : "Project and files published.";
          const previousProjects = [...portfolioProjects];

          if (editId) {
            portfolioProjects[editIndex] = { ...portfolioProjects[editIndex], ...projectPayload };
          } else {
            const nextId = getNextProjectId();
            portfolioProjects.unshift({ id: nextId, ...projectPayload });
          }

          submitButton.textContent = "Publishing project…";
          let saved = false;
          try {
            saved = await saveCmsState(updateCmsProjectUploadProgress);
          } finally {
            submitButton.disabled = false;
            submitButton.textContent = submitButtonLabel;
            cmsProjectPdfUploadActive = false;
            renderCmsProjectPdfs();
            resetCmsProjectUploadProgress();
          }
          if (!saved) {
            portfolioProjects = previousProjects;
            setCmsProjectPublishStatus(
              "error",
              `Project was not published: ${lastCmsSaveError || "Unknown error. Check your connection and try again."}`
            );
            return;
          }
          resetCmsProjectForm();
          buildCarouselCards();
          renderAdminDashboard();
          setCmsProjectPublishStatus("success", editId ? "Project updated and published successfully." : "Project published successfully.");
          showCmsToast(successMessage);
        });
      }

      const cancelEditProjBtn = document.getElementById("cmsCancelEditProjectBtn");
      if (cancelEditProjBtn) cancelEditProjBtn.addEventListener("click", resetCmsProjectForm);

      // Save Platform Content Form
      const cmsContentForm = document.getElementById("cmsContentForm");
      if (cmsContentForm) {
        cmsContentForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          cmsConfig.studioTagEn = document.getElementById("cmsStudioTagEn").value;
          cmsConfig.studioTagAr = document.getElementById("cmsStudioTagAr").value;
          cmsConfig.heroTitleEn = document.getElementById("cmsHeroTitleEn").value;
          cmsConfig.heroTitleAr = document.getElementById("cmsHeroTitleAr").value;
          cmsConfig.heroSubEn = document.getElementById("cmsHeroSubEn").value;
          cmsConfig.heroSubAr = document.getElementById("cmsHeroSubAr").value;
          cmsConfig.aboutBioEn = document.getElementById("cmsAboutBioEn").value;
          cmsConfig.aboutBioAr = document.getElementById("cmsAboutBioAr").value;
          cmsConfig.aboutTitleEn = document.getElementById("cmsAboutTitleEn").value;
          cmsConfig.aboutTitleAr = document.getElementById("cmsAboutTitleAr").value;
          cmsConfig.aboutStatusEn = document.getElementById("cmsAboutStatusEn").value;
          cmsConfig.aboutStatusAr = document.getElementById("cmsAboutStatusAr").value;
          cmsConfig.resumeTitleEn = document.getElementById("cmsResumeTitleEn").value;
          cmsConfig.resumeTitleAr = document.getElementById("cmsResumeTitleAr").value;
          cmsConfig.resumeIntroEn = document.getElementById("cmsResumeIntroEn").value;
          cmsConfig.resumeIntroAr = document.getElementById("cmsResumeIntroAr").value;
          cmsConfig.partnersTitleEn = document.getElementById("cmsPartnersTitleEn").value;
          cmsConfig.partnersTitleAr = document.getElementById("cmsPartnersTitleAr").value;
          const saved = await saveCmsState();
          applyLanguageUI();
          if (saved) showCmsToast("Platform content & texts updated!");
        });
      }

      // Save Contact & Security Form
      const cmsContactForm = document.getElementById("cmsContactForm");
      if (cmsContactForm) {
        cmsContactForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          cmsConfig.waNumber = document.getElementById("cmsWaNumber").value.replace(/[^0-9]/g, "");
          cmsConfig.waDisplay = document.getElementById("cmsWaDisplay").value;
          cmsConfig.email = document.getElementById("cmsEmailAddr").value;
          cmsConfig.behanceUrl = document.getElementById("cmsBehanceUrl").value;
          cmsConfig.socialHandle = document.getElementById("cmsSocialHandle").value;
          const saved = await saveCmsState();
          applyCmsThemeAndContact();
          if (saved) showCmsToast("Contact & social details saved!");
        });
      }

      const cmsPasswordForm = document.getElementById("cmsPasswordForm");
      if (cmsPasswordForm) {
        cmsPasswordForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const newPassword = document.getElementById("cmsNewPassword").value;
          const confirmation = document.getElementById("cmsConfirmPassword").value;
          if (newPassword !== confirmation) {
            showCmsToast("The new password and confirmation do not match.");
            return;
          }
          if (!supabaseClient || !isAdminAuthenticated) {
            showCmsToast("Sign in as an authorized administrator before changing the password.");
            return;
          }
          let error;
          try {
            ({ error } = await supabaseClient.auth.updateUser({ password: newPassword }));
          } catch (passwordError) {
            console.error("Unable to reach Supabase Auth to update the password.", passwordError);
            showCmsToast("Password could not be updated. Check your connection and try again.");
            return;
          }
          if (error) {
            console.error("Unable to update the Supabase administrator password.", error);
            showCmsToast(`Password could not be updated: ${error.message}`);
            return;
          }
          cmsPasswordForm.reset();
          showCmsToast("Administrator password updated.");
        });
      }
      // Live Color Picker Hex Labels
      ["Primary", "Bg", "Muted"].forEach((key) => {
        const input = document.getElementById(`cmsColor${key}`);
        const hexLbl = document.getElementById(`cmsColor${key}Hex`);
        if (input && hexLbl) {
          input.addEventListener("input", () => {
            hexLbl.textContent = input.value.toUpperCase();
          });
        }
      });

      // Custom Logo Upload
      const customLogoFile = document.getElementById("cmsCustomLogoFile");
      if (customLogoFile) {
        customLogoFile.addEventListener("change", (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = async () => {
            cmsConfig.customLogoDataUrl = reader.result;
            applyCmsThemeAndContact();
            if (await saveCmsState()) showCmsToast("Custom logo uploaded!");
          };
          reader.readAsDataURL(file);
        });
      }

      const useSigLogoBtn = document.getElementById("cmsUseSignatureLogoBtn");
      if (useSigLogoBtn) {
        useSigLogoBtn.addEventListener("click", async () => {
          cmsConfig.customLogoDataUrl = "";
          applyCmsThemeAndContact();
          if (await saveCmsState()) showCmsToast("Restored signature calligraphy logo.");
        });
      }

      const cmsIdentityForm = document.getElementById("cmsIdentityForm");
      if (cmsIdentityForm) {
        cmsIdentityForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          cmsConfig.primaryColor = document.getElementById("cmsColorPrimary").value;
          cmsConfig.bgColor = document.getElementById("cmsColorBg").value;
          cmsConfig.mutedColor = document.getElementById("cmsColorMuted").value;
          cmsConfig.customLogoText = document.getElementById("cmsCustomLogoBrandText").value;
          applyCmsThemeAndContact();
          if (await saveCmsState()) showCmsToast("Brand identity & colors applied!");
        });
      }

      const cmsHomeBtn = document.getElementById("cmsHomeBtn");
      if (cmsHomeBtn) {
        cmsHomeBtn.addEventListener("click", () => {
          switchPage("home");
        });
      }

      const cmsLogoutBtn = document.getElementById("cmsLogoutBtn");
      if (cmsLogoutBtn) {
        cmsLogoutBtn.addEventListener("click", async () => {
          if (supabaseClient) {
            try {
              const { error } = await supabaseClient.auth.signOut();
              if (error) throw error;
            } catch (error) {
              console.error("Unable to sign out of Supabase.", error);
              showCmsToast(`Could not sign out: ${error.message || "Supabase request failed."}`);
              return;
            }
          }
          isAdminAuthenticated = false;
          applyCmsThemeAndContact();
          switchPage("home");
        });
      }

      const cmsResetDefaultsBtn = document.getElementById("cmsResetDefaultsBtn");
      if (cmsResetDefaultsBtn) {
        cmsResetDefaultsBtn.addEventListener("click", async () => {
          if (!window.confirm("Reset all portfolio content and settings to their defaults?")) return;
          cmsConfig = { ...defaultCmsConfig };
          restoreCmsContentDefaults();
          const saved = await saveCmsState();
          applyCmsThemeAndContact();
          applyLanguageUI();
          renderAdminDashboard();
          if (saved) showCmsToast("Platform defaults restored and published.");
        });
      }

      applyLanguageUI();

      // Support Direct URL Hash Routing (#project/1 .. #project/9, #resume, #partners, #about, #admin)
      const handleInitialRoute = () => {
        const hash = window.location.hash;
        if (hash.startsWith("#project/")) {
          const id = parseInt(hash.replace("#project/", ""), 10);
          if (cmsPortfolioContentReady && !isNaN(id)) openProjectPage(id);
        } else if (hash === "#resume" || hash === "#partners" || hash === "#about" || hash === "#blog" || hash.startsWith("#blog/")) {
          switchPage(hash.replace("#", "").split("/")[0]);
        } else if (hash === "#admin" && supabaseClient) {
          switchPage("admin");
        }
      };
      handleInitialRoute();
      window.addEventListener("hashchange", handleInitialRoute);

      const hasStoredSession = (() => {
        try { return Object.keys(localStorage).some((k) => /^sb-.*-auth-token$/.test(k)); } catch { return false; }
      })();
      const loadRemotePortfolio = async () => {
        if (!hasStoredSession && window.location.hash !== "#admin") {
          // Visitors: read public content over plain REST; load the Supabase library only when needed.
          const contentLoaded = await loadCmsState();
          applyCmsThemeAndContact();
          if (contentLoaded) applyLanguageUI();
          else buildCarouselCards();
          if (cmsPortfolioContentReady) handleInitialRoute();
          else if (window.location.hash.startsWith("#project/")) history.replaceState(null, "", "#home");
          hideSiteLoader();
          return;
        }
        await initializeSupabaseClient();
        await restoreAdminSession();
        const contentLoaded = await loadCmsState();
        applyCmsThemeAndContact();
        if (contentLoaded) applyLanguageUI();
        else buildCarouselCards();
        if (cmsPortfolioContentReady) handleInitialRoute();
        else if (window.location.hash.startsWith("#project/")) {
          history.replaceState(null, "", "#home");
        }
        if (window.location.hash === "#admin") {
          if (isAdminAuthenticated) switchPage("admin");
          else openAdminLoginModal();
        }
        hideSiteLoader();
      };
      loadRemotePortfolio().catch((error) => {
        console.error("Unable to initialize online portfolio services.", error);
        cmsProjectsLoadState = cmsPortfolioContentReady ? "ready" : "error";
        if (!cmsPortfolioContentReady) buildCarouselCards();
        showCmsToast("Online services are unavailable. Showing cached projects when available.");
        if (window.location.hash.startsWith("#project/") && !cmsPortfolioContentReady) {
          history.replaceState(null, "", "#home");
        }
        hideSiteLoader();
      });
      if (cmsPortfolioContentReady) hideSiteLoader();
    });
