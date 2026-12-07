"use strict";

(() => {
    const artworkInput = document.getElementById("studioArtwork");
    const productSelect = document.getElementById("studioProduct");
    const placementSelect = document.getElementById("studioPlacement");
    const previewImage = document.getElementById("studioArtworkPreview");
    const productMockup = document.getElementById("studioProductMockup");
    const productImage = document.getElementById("studioProductImage");
    const canvas = document.getElementById("studioPreviewCanvas");
    const dynamicMockupImage = document.getElementById("studioDynamicMockup");
    const placeholder = document.getElementById("studioPreviewPlaceholder");
    const fileName = document.getElementById("studioFileName");
    const previewStatus = document.getElementById("studioPreviewStatus");
    const mockupLoading = document.getElementById("studioMockupLoading");
    const loadingTitle = document.getElementById("studioLoadingTitle");
    const loadingMessage = document.getElementById("studioLoadingMessage");
    const submitButton = document.getElementById("studioSubmit");
    const orderPanel = document.getElementById("studioOrderPanel");
    const orderForm = document.getElementById("studioOrderForm");
    const backButton = document.getElementById("studioBackButton");
    const faceCheckStatus = document.getElementById("studioFaceCheckStatus");
    const gallery = document.getElementById("studioMockupGallery");
    const previewPanel = document.querySelector(".design-studio-preview");
    const galleryStatus = document.getElementById("studioGalleryStatus");
    const colourControl = document.getElementById("studioColourControl");
    const productColourSelect = document.getElementById("studioProductColour");

    const productColourImages = {
        "T-shirt": {
            black: "../assets/images/01-black-tshirt.png",
            red: "../assets/images/colour-variants/tshirt-red.png",
            "royal-blue": "../assets/images/colour-variants/tshirt-royal-blue.png",
            white: "../assets/images/colour-variants/tshirt-white.png"
        },
        "Cap": {
            black: "../assets/images/colour-variants/cap-black.png",
            red: "../assets/images/colour-variants/cap-red.png",
            "royal-blue": "../assets/images/colour-variants/cap-royal-blue.png",
            white: "../assets/images/colour-variants/cap-white.png"
        },
        "Mug": {
            white: "../assets/images/colour-variants/mug-white.png",
            black: "../assets/images/colour-variants/mug-black.png",
            red: "../assets/images/colour-variants/mug-red.png",
            "royal-blue": "../assets/images/colour-variants/mug-royal-blue.png"
        },
        "Tote bag": {
            "natural-canvas": "../assets/images/tote-transparent.png",
            black: "../assets/images/colour-variants/tote-black.png",
            red: "../assets/images/colour-variants/tote-red.png",
            "royal-blue": "../assets/images/colour-variants/tote-royal-blue.png",
            white: "../assets/images/colour-variants/tote-white.png"
        },
        "Pillow": {
            white: "../assets/images/06-white-square-pillow.png",
            black: "../assets/images/colour-variants/pillow-black.png",
            red: "../assets/images/colour-variants/pillow-red.png",
            "royal-blue": "../assets/images/colour-variants/pillow-royal-blue.png"
        }
    };

    const galleryProducts = [
        {
            name: "T-shirt",
            image: "studioGalleryTshirt",
            status: "studioGalleryTshirtStatus",
            src: "../assets/images/01-black-tshirt.png"
        },
        {
            name: "Cap",
            image: "studioGalleryCap",
            status: "studioGalleryCapStatus",
            src: "../assets/images/02-navy-baseball-cap.png"
        },
        {
            name: "Mug",
            image: "studioGalleryMug",
            status: "studioGalleryMugStatus",
            src: "../assets/images/03-white-ceramic-mug.png"
        },
        {
            name: "Picture Frame",
            image: "studioGalleryFrame",
            status: "studioGalleryFrameStatus",
            src: "../assets/images/04-black-picture-frame.png"
        },
        {
            name: "Tote bag",
            image: "studioGalleryTote",
            status: "studioGalleryToteStatus",
            src: "../assets/images/05-natural-canvas-tote.png"
        },
        {
            name: "Pillow",
            image: "studioGalleryPillow",
            status: "studioGalleryPillowStatus",
            src: "../assets/images/06-white-square-pillow.png"
        }
    ];

    if (
        !artworkInput || !productSelect || !placementSelect ||
        !previewImage || !productMockup || !productImage || !canvas
    ) {
        console.error("SELFII Design Studio: Required elements are missing.");
        return;
    }

    const fabricLightingMap = new Image();
    fabricLightingMap.src =
        "../assets/images/displacement/tshirt-fabric-lighting.png";

    const context = canvas.getContext("2d");

    if (!context) {
        console.error("SELFII Design Studio: Canvas is not supported.");
        return;
    }

    const productImages = {
        "T-shirt": "../assets/images/selfii-black-tshirt-front.png",
        "Shorts": "../assets/images/selfii-black-shorts-mockup.png"
    };

    const placements = {
        "Front": { x: 0.50, y: 0.49, width: 0.25 },
        "Back": { x: 0.50, y: 0.49, width: 0.25 },
        "Left chest": { x: 0.60, y: 0.39, width: 0.12 },
        "Full front": { x: 0.50, y: 0.49, width: 0.37 }
    };

    // Printable areas measured from the six static product mockups.
    // Coordinates are percentages of the original mockup image.
    const productPrintAreas = {
        "T-shirt": {
            left: 0.30, right: 0.75,
            top: 0.25, bottom: 0.45
        },
        "Cap": {
            left: 0.26, right: 0.74,
            top: 0.29, bottom: 0.53
        },
        "Mug": {
            left: 0.10, right: 0.62,
            top: 0.27, bottom: 0.83
        },
        "Picture Frame": {
            left: 0.25, right: 0.80,
            top: 0.17, bottom: 0.80
        },
        "Tote bag": {
            left: 0.14, right: 0.86,
            top: 0.35, bottom: 0.85
        },
        "Pillow": {
            left: 0.10, right: 0.90,
            top: 0.10, bottom: 0.90
        }
    };

    function drawArtworkInArea(targetContext, artwork, productName, bounds) {
        if (!artwork || !artwork.naturalWidth || !artwork.naturalHeight) {
            return;
        }

        const area = productPrintAreas[productName] || {
            left: 0.325,
            right: 0.675,
            top: 0.325,
            bottom: 0.675
        };

        const areaX = bounds.x + bounds.width * area.left;
        const areaY = bounds.y + bounds.height * area.top;
        const areaWidth = bounds.width * (area.right - area.left);
        const areaHeight = bounds.height * (area.bottom - area.top);

        // Preserve the original T-shirt sizing.
        // Fill the printable area on all other products.
        const scale = productName === "T-shirt"
            ? Math.min(
                areaWidth / artwork.naturalWidth,
                areaHeight / artwork.naturalHeight
            ) * 1.30
            : productName === "Mug"
                ? (areaWidth / artwork.naturalWidth) * 1.08
                : productName === "Tote bag"
                    ? Math.min(
                        areaWidth / artwork.naturalWidth,
                        areaHeight / artwork.naturalHeight
                    ) * 0.85
                    : productName === "Pillow"
                        ? Math.min(
                            areaWidth / artwork.naturalWidth,
                            areaHeight / artwork.naturalHeight
                        ) * 0.75
                        : Math.max(
                            areaWidth / artwork.naturalWidth,
                            areaHeight / artwork.naturalHeight
                        );

        targetContext.save();
        targetContext.beginPath();

        if (productName === "T-shirt") {
            targetContext.rect(
                areaX,
                areaY - areaHeight * 0.15,
                areaWidth,
                areaHeight * 1.30
            );
        } else {
            targetContext.rect(
                areaX,
                areaY,
                areaWidth,
                areaHeight
            );
        }

        targetContext.clip();

        const width = artwork.naturalWidth * scale;
        const height = artwork.naturalHeight * scale *
            (productName === "T-shirt" ? 1.20 : 1);
        const x = areaX + (areaWidth - width) / 2 -
            (productName === "Mug" ? areaWidth * 0.03 :
             productName === "Tote bag" ? areaWidth * 0.05 :
             productName === "Pillow" ? areaWidth * 0.03 : 0);
        const y = areaY + (areaHeight - height) / 2 +
            (productName === "Tote bag" ? areaHeight * 0.05 : 0);

        if (productName === "T-shirt") {
            // Draw the original artwork directly to preserve its sharpness.
            targetContext.drawImage(artwork, x, y, width, height);

            if (fabricLightingMap.complete &&
                fabricLightingMap.naturalWidth > 0) {
                let lightingCanvas;

                try {
                    const resolution = 512;
                    lightingCanvas = document.createElement("canvas");
                    lightingCanvas.width = resolution;
                    lightingCanvas.height = resolution;

                    const lightingContext = lightingCanvas.getContext("2d");

                    if (lightingContext) {
                        // Build a low-resolution lighting layer.
                        lightingContext.drawImage(
                            fabricLightingMap,
                            0, 0, resolution, resolution
                        );

                        // Keep the lighting effect inside the artwork shape.
                        lightingContext.globalCompositeOperation =
                            "destination-in";

                        lightingContext.drawImage(
                            artwork,
                            0, 0, resolution, resolution
                        );

                        // Blend fabric highlights and shadows into the print.
                        targetContext.save();
                        targetContext.globalAlpha = 0.28;
                        targetContext.globalCompositeOperation = "soft-light";

                        targetContext.drawImage(
                            lightingCanvas,
                            x, y, width, height
                        );

                        targetContext.restore();
                    }
                } catch (error) {
                    console.warn(
                        "T-shirt fabric lighting could not be applied.",
                        error
                    );
                } finally {
                    if (lightingCanvas) {
                        lightingCanvas.width = 1;
                        lightingCanvas.height = 1;
                    }
                }
            }
        } else {
            targetContext.drawImage(artwork, x, y, width, height);
        }

        targetContext.restore();
    }

    const methodLabels = {
        "dtg": "DTG printing",
        "screen-print": "Screen printing",
        "embroidery": "Embroidery"
    };

    let uploadedArtwork = null;
    let previewURL = null;
    let artworkReady = false;
    let mockupRequestId = 0;
    let faceCheckRequestId = 0;
    let galleryGenerationId = 0;
    let galleryGenerating = false;
    let galleryThumbnailURLs = new Set();

    function setMockupLoading(visible, title, message) {
        if (!mockupLoading) return;

        mockupLoading.hidden = !visible;

        if (title && loadingTitle) {
            loadingTitle.textContent = title;
        }

        if (message && loadingMessage) {
            loadingMessage.textContent = message;
        }
    }

    function getPrintStyle() {
        return document.querySelector(
            'input[name="studioPrintStyle"]:checked'
        )?.value || "full-photo";
    }

    function getProductionMethod() {
        return document.querySelector(
            'input[name="studioProductionMethod"]:checked'
        )?.value || "dtg";
    }

    function updatePreviewStatus() {
        if (!previewStatus) return;

        const product = productSelect.value;
        const method = methodLabels[getProductionMethod()] || "DTG printing";

        if (!uploadedArtwork) {
            previewStatus.textContent = `${product} · Ready for your artwork`;
            return;
        }

        const style = getPrintStyle() === "full-photo"
            ? "Full photo"
            : "Background removal requested";

        previewStatus.textContent =
            `${product} · ${placementSelect.value} · ${method} · ${style}`;
    }

    function prepareProductGallery() {
        if (!gallery) return;

        gallery.hidden = false;

        galleryThumbnailURLs.forEach((url) => URL.revokeObjectURL(url));
        galleryThumbnailURLs.clear();

        if (galleryStatus) {
            galleryStatus.textContent = "Preparing your six product previews...";
        }

        galleryProducts.forEach((product) => {
            const image = document.getElementById(product.image);
            const status = document.getElementById(product.status);

            if (image) {
                image.hidden = true;
                image.removeAttribute("src");
            }

            if (status) {
                status.textContent = "Waiting for preview...";
            }
        });
    }

    async function makeSmallThumbnail(mockupSrc, productName) {
        if (!previewImage.complete || !previewImage.naturalWidth) {
            throw new Error("Uploaded artwork is not ready.");
        }

        const mockupImage = new Image();

        await new Promise((resolve, reject) => {
            mockupImage.onload = resolve;
            mockupImage.onerror = reject;
            mockupImage.src = mockupSrc;
        });

        const maxDimension = 360;
        const scale = Math.min(
            1,
            maxDimension / Math.max(
                mockupImage.naturalWidth,
                mockupImage.naturalHeight
            )
        );

        const width = Math.max(1, Math.round(mockupImage.naturalWidth * scale));
        const height = Math.max(1, Math.round(mockupImage.naturalHeight * scale));

        const thumbnailCanvas = document.createElement("canvas");
        thumbnailCanvas.width = width;
        thumbnailCanvas.height = height;

        const thumbnailContext = thumbnailCanvas.getContext("2d");

        if (!thumbnailContext) {
            throw new Error("Could not create thumbnail canvas.");
        }

        thumbnailContext.drawImage(mockupImage, 0, 0, width, height);

        drawArtworkInArea(thumbnailContext, previewImage, productName, {
            x: 0,
            y: 0,
            width,
            height
        });

        const blob = await new Promise(resolve => {
            thumbnailCanvas.toBlob(resolve, "image/jpeg", 0.78);
        });

        thumbnailCanvas.width = 1;
        thumbnailCanvas.height = 1;
        mockupImage.src = "";

        if (!blob) {
            throw new Error("Could not create thumbnail image.");
        }

        return URL.createObjectURL(blob);
    }

    async function generateProductGallery(artwork, generationId) {
        let completed = 0;

        try {
            for (const product of galleryProducts) {
                if (generationId !== galleryGenerationId) return;

                const image = document.getElementById(product.image);
                const status = document.getElementById(product.status);

                if (!image || !status) continue;

                status.textContent = "Preparing " + product.name + "...";

                try {
                    const thumbnailURL = await makeSmallThumbnail(product.src, product.name);

                    if (generationId !== galleryGenerationId) {
                        URL.revokeObjectURL(thumbnailURL);
                        return;
                    }

                    galleryThumbnailURLs.add(thumbnailURL);
                    image.src = thumbnailURL;
                    image.hidden = false;

                    status.textContent = "Preview ready";
                    completed++;
                } catch (error) {
                    console.error(
                        "SELFII: Could not prepare " + product.name,
                        error
                    );

                    status.textContent = "Preview unavailable";
                }
            }

            if (generationId === galleryGenerationId && galleryStatus) {
                galleryStatus.textContent =
                    completed === galleryProducts.length
                        ? "All six product previews are ready. Choose your product."
                        : `${completed} of 6 product previews are ready.`;
            }
        } catch (error) {
            console.error("SELFII gallery generation failed:", error);

            if (generationId === galleryGenerationId && galleryStatus) {
                galleryStatus.textContent =
                    "Some previews could not be generated.";
            }
        } finally {
            if (generationId === galleryGenerationId) {
                galleryGenerating = false;
                updateProductPreview();
            }
        }
    }

    function drawContainedImage(image) {
        const scale = Math.min(
            canvas.width / image.naturalWidth,
            canvas.height / image.naturalHeight
        );

        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        const x = (canvas.width - width) / 2;
        const y = (canvas.height - height) / 2;

        context.drawImage(image, x, y, width, height);
    }

    function drawArtwork() {
        if (!artworkReady || !previewImage.naturalWidth) return;

        const imageScale = Math.min(
            canvas.width / productImage.naturalWidth,
            canvas.height / productImage.naturalHeight
        );

        const imageWidth = productImage.naturalWidth * imageScale;
        const imageHeight = productImage.naturalHeight * imageScale;

        const bounds = {
            x: (canvas.width - imageWidth) / 2,
            y: (canvas.height - imageHeight) / 2,
            width: imageWidth,
            height: imageHeight
        };

        const method = getProductionMethod();

        context.save();

        if (method === "dtg") {
            context.globalAlpha = 0.92;
        } else if (method === "screen-print") {
            context.globalAlpha = 1;
        } else {
            context.globalAlpha = 0.96;
            context.shadowColor = "rgba(0, 0, 0, 0.45)";
            context.shadowBlur = 2;
            context.shadowOffsetX = 1;
            context.shadowOffsetY = 1;
        }

        drawArtworkInArea(context, previewImage, productSelect.value, bounds);
        context.restore();
    }

    function renderCanvas() {
        context.clearRect(0, 0, canvas.width, canvas.height);

        if (!productImage.complete || !productImage.naturalWidth) {
            return;
        }

        drawContainedImage(productImage);
        drawArtwork();
    }

    function updateProductPreview() {
        const product = productSelect.value;

        const selectedMockup = galleryProducts.find(
            item => item.name === product
        );

        const availableColours = productColourImages[product];
        const image = ["Mug", "Tote bag", "Pillow"].includes(product) && productColourSelect?.dataset.userSelected !== "true"
            ? selectedMockup?.src || productImages[product]
            : availableColours && productColourSelect
                ? availableColours[productColourSelect.value] || selectedMockup?.src || Object.values(availableColours)[0]
                : selectedMockup?.src || productImages[product];

        if (colourControl) {
            colourControl.hidden = !availableColours;
        }

        if (productColourSelect && availableColours) {
            const options = Object.keys(availableColours);
            const currentColour =
                productColourSelect.dataset.userSelected !== "true"
                    ? (product === "Mug" || product === "Pillow" ? "white" :
                       product === "Tote bag" ? "natural-canvas" :
                       productColourSelect.value)
                    : productColourSelect.value;

            productColourSelect.replaceChildren(
                ...options.map(colour => {
                    const option = document.createElement("option");
                    option.value = colour;
                    option.textContent = colour
                        .split("-")
                        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                        .join(" ");
                    return option;
                })
            );

            productColourSelect.value = options.includes(currentColour)
                ? currentColour
                : options[0];

            const label = colourControl?.querySelector("label");
            if (label) {
                label.textContent = product + " colour";
            }
        }

        if (!image) {
            productMockup.hidden = true;
            canvas.hidden = true;

            if (placeholder) {
                placeholder.hidden = false;
                placeholder.innerHTML = `
                    <i class="fa-solid fa-shirt"></i>
                    <h3>${product} preview coming soon</h3>
                    <p>Your selected product will receive its own mockup.</p>
                `;
            }

            updatePreviewStatus();
            return;
        }

        productMockup.hidden = false;

        if (placeholder) {
            placeholder.hidden = true;
        }

        productImage.hidden = true;
        canvas.hidden = false;

        if (dynamicMockupImage) {
            dynamicMockupImage.hidden = true;
        }

        productImage.onload = renderCanvas;

        productImage.onerror = () => {
            console.error("SELFII: Could not load product mockup:", image);

            if (previewStatus) {
                previewStatus.textContent = "Could not load product mockup";
            }
        };

        if (productImage.getAttribute("src") !== image) {
            productImage.src = image;
        } else if (productImage.complete && productImage.naturalWidth) {
            renderCanvas();
        }

        updatePreviewStatus();
    }

    artworkInput.addEventListener("change", async () => {
        const file = artworkInput.files?.[0];
        if (!file) return;

        const faceCheckId = ++faceCheckRequestId;
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            artworkInput.value = "";
            alert("Please select a JPG, PNG or WEBP image.");
            return;
        }

        if (file.size === 0 || file.size > 5 * 1024 * 1024) {
            artworkInput.value = "";
            alert("Please select a valid image no larger than 5 MB.");
            return;
        }

        uploadedArtwork = null;
        artworkReady = false;
        mockupRequestId++;

        galleryGenerationId++;
        galleryGenerating = false;
        prepareProductGallery();

        if (faceCheckStatus) {
            faceCheckStatus.textContent = "Checking your photo for a visible face...";
        }
        if (fileName) fileName.textContent = file.name;

        try {
            if (typeof window.SELFII_detectFace !== "function") {
                throw new Error("The face-check service is unavailable.");
            }

            const hasFace = await window.SELFII_detectFace(file);

            if (faceCheckId !== faceCheckRequestId) return;

            if (!hasFace) {
                artworkInput.value = "";
                if (faceCheckStatus) {
                    faceCheckStatus.textContent =
                        "No clear face was detected. Please upload a selfie with your face visible.";
                }
                if (fileName) fileName.textContent = "No selfie uploaded yet.";
                return;
            }

            uploadedArtwork = file;

            if (faceCheckStatus) {
                faceCheckStatus.textContent =
                    "Face detected. Your selfie has passed the photo check.";
            }

            if (previewURL) URL.revokeObjectURL(previewURL);
            previewURL = URL.createObjectURL(file);

            previewImage.onload = () => {
                artworkReady = true;
                renderCanvas();
                prepareProductGallery();

                galleryGenerating = true;
                updateProductPreview();
                updatePreviewStatus();

                const generationId = galleryGenerationId;
                generateProductGallery(uploadedArtwork, generationId);
            };

            previewImage.onerror = () => {
                uploadedArtwork = null;
                artworkReady = false;
                if (faceCheckStatus) {
                    faceCheckStatus.textContent =
                        "The photo could not be loaded. Please try another image.";
                }
            };

            previewImage.src = previewURL;
            previewImage.hidden = true;

            if (placeholder) placeholder.hidden = true;
            updatePreviewStatus();

            console.log("SELFII selfie passed face detection:", file.name);
        } catch (error) {
            if (faceCheckId !== faceCheckRequestId) return;

            console.error("SELFII face detection failed:", error);
            uploadedArtwork = null;
            artworkReady = false;
            artworkInput.value = "";

            if (faceCheckStatus) {
                faceCheckStatus.textContent =
                    "We couldn't verify this photo. Check your connection and try again.";
            }
            if (fileName) fileName.textContent = "No selfie uploaded yet.";
        }
    });

    if (productColourSelect) {
        productColourSelect.addEventListener("change", () => {
            productColourSelect.dataset.userSelected = "true";
            updateProductPreview();
        });
    }

    productSelect.addEventListener("change", () => {
        productColourSelect.dataset.userSelected = "false";
        updateProductPreview();

        document.querySelectorAll(".studio-gallery-card").forEach((card) => {
            card.classList.toggle(
                "is-selected",
                card.dataset.product === productSelect.value
            );
        });

        updatePreviewStatus();
    });

    document.querySelectorAll("[data-select-product]").forEach((button) => {
        button.addEventListener("click", () => {
            if (!uploadedArtwork) {
                alert("Please upload a selfie and wait for the face check first.");
                artworkInput.click();
                return;
            }

            productSelect.value = button.dataset.selectProduct;
            productSelect.dispatchEvent(new Event("change", { bubbles: true }));

            // Customers see their 2D product preview first.
            if (["T-shirt", "Mug", "Cap", "Picture Frame", "Tote bag", "Pillow"].includes(button.dataset.selectProduct)) {
                if (previewPanel) previewPanel.hidden = false;
                if (orderPanel) orderPanel.hidden = true;
                if (submitButton) submitButton.hidden = false;

                previewPanel?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
                return;
            }

            // Keep the existing order flow for the other products.
            if (!orderPanel || !orderForm) {
                alert("The customer details form could not be loaded.");
                return;
            }

            orderPanel.hidden = false;
            if (submitButton) submitButton.hidden = true;
            orderPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });

    placementSelect.addEventListener("change", () => {
        renderCanvas();
        updatePreviewStatus();
    });

    document.querySelectorAll(
        'input[name="studioPrintStyle"], input[name="studioProductionMethod"]'
    ).forEach((radio) => {
        radio.addEventListener("change", () => {
            renderCanvas();
            updatePreviewStatus();
        });
    });

    submitButton?.addEventListener("click", () => {
        if (!uploadedArtwork) {
            alert("Please upload your artwork before continuing.");
            artworkInput.click();
            return;
        }

        if (!orderPanel || !orderForm) {
            alert("The customer details form could not be loaded.");
            return;
        }

        orderPanel.hidden = false;
        submitButton.hidden = true;
        orderPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    backButton?.addEventListener("click", () => {
        if (orderPanel) {
            orderPanel.hidden = true;
        }

        if (gallery) {
            gallery.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });


    orderForm?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const status = document.getElementById("studioOrderStatus");
        const orderSubmit = document.getElementById("studioOrderSubmit");

        if (!uploadedArtwork) {
            status.textContent = "Please upload your artwork before submitting.";
            return;
        }

        if (!orderForm.reportValidity()) return;

        const selectedMethod = getProductionMethod();
        const designDetails = [
            `Print method: ${methodLabels[selectedMethod] || "DTG printing"}`,
            `Additional instructions: ${document.getElementById("studioDesignDetails").value.trim()}`
        ].join("\n");

        const formData = new FormData();

        formData.append("artwork", uploadedArtwork);
        formData.append("customerName", document.getElementById("studioCustomerName").value.trim());
        formData.append("customerEmail", document.getElementById("studioCustomerEmail").value.trim());
        formData.append("customerPhone", document.getElementById("studioCustomerPhone").value.trim());
        formData.append("item", productSelect.value);
        formData.append("supplyOption", document.getElementById("studioSupplyOption").value);
        formData.append("placement", placementSelect.value);
        formData.append("purpose", document.getElementById("studioPurpose").value);
        formData.append("quantity", document.getElementById("studioQuantity").value);
        formData.append("designDetails", designDetails);

        const preferredDate = document.getElementById("studioPreferredDate").value;

        if (preferredDate) {
            formData.append("preferredDate", preferredDate);
        }

        const originalButtonText = orderSubmit.textContent;

        orderSubmit.disabled = true;
        orderSubmit.textContent = "Submitting...";
        status.textContent = "Uploading your artwork and submitting your print request...";

        try {
            const response = await fetch(
                `${window.SELFII_API_URL}/print-requests`,
                {
                    method: "POST",
                    body: formData
                }
            );

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Your print request could not be submitted."
                );
            }

            const requestId = result.request?._id || result.request?.id;

            status.textContent = requestId
                ? `Your print request was submitted successfully. Reference: ${requestId}`
                : "Your print request was submitted successfully. SELFII will contact you soon.";

            const confirmation = document.getElementById("studioOrderConfirmation");
            const confirmationReference = document.getElementById("studioConfirmationReference");
            const confirmationPreview = document.getElementById("studioConfirmationPreview");
            const confirmationDetails = document.getElementById("studioConfirmationDetails");

            if (confirmation && confirmationPreview && confirmationDetails) {
                confirmationReference.textContent = requestId
                    ? `Order reference: ${requestId}`
                    : "Your request has been received.";

                confirmationPreview.replaceChildren();

                if (canvas.width && canvas.height) {
                    try {
                        const preview = document.createElement("img");
                        preview.src = canvas.toDataURL("image/png");
                        preview.alt = `Your ${productSelect.value} print design preview`;
                        preview.className = "studio-confirmation-image";
                        confirmationPreview.appendChild(preview);
                    } catch (previewError) {
                        console.warn("SELFII: Could not capture the design preview:", previewError);
                    }
                }

                const details = [
                    ["Customer", document.getElementById("studioCustomerName").value.trim()],
                    ["Email", document.getElementById("studioCustomerEmail").value.trim()],
                    ["Phone", document.getElementById("studioCustomerPhone").value.trim()],
                    ["Product", productSelect.value],
                    ["Colour", productColourSelect?.selectedOptions[0]?.textContent || "Default colour"],
                    ["Print position", placementSelect.value],
                    ["Quantity", document.getElementById("studioQuantity").value],
                    ["Item supply", document.getElementById("studioSupplyOption").selectedOptions[0]?.textContent || ""],
                    ["Purpose", document.getElementById("studioPurpose").value],
                    ["Preferred date", preferredDate || "Not specified"],
                    ["Print method", methodLabels[selectedMethod] || "DTG printing"],
                    ["Instructions", document.getElementById("studioDesignDetails").value.trim()]
                ];

                confirmationDetails.replaceChildren();

                details.forEach(([label, value]) => {
                    const row = document.createElement("p");
                    const heading = document.createElement("strong");
                    heading.textContent = `${label}: `;
                    row.append(heading, document.createTextNode(value));
                    confirmationDetails.appendChild(row);
                });

                orderForm.hidden = true;
                confirmation.hidden = false;
                confirmation.scrollIntoView({ behavior: "smooth", block: "start" });
            }

            orderSubmit.textContent = "Request submitted";
        } catch (error) {
            console.error("SELFII print request submission failed:", error);
            status.textContent = error.message || "Something went wrong. Please try again.";
            orderSubmit.disabled = false;
            orderSubmit.textContent = originalButtonText;
        }
    });

    updateProductPreview();

    window.addEventListener("beforeunload", () => {
        if (previewURL) {
            URL.revokeObjectURL(previewURL);
        }

        galleryThumbnailURLs.forEach((url) => URL.revokeObjectURL(url));
        galleryThumbnailURLs.clear();
    });

    console.log("SELFII Canvas Design Studio initialized.");
})();
