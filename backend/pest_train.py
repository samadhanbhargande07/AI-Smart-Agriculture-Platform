import os
import shutil
import torch
from ultralytics import YOLO


# =====================================================
# AI PEST DETECTION - GPU AUTO TRAINING
# =====================================================

print("==============================================")
print("🐛 AI PEST DETECTION - GPU AUTO TRAINING")
print("==============================================")


# =====================================================
# GPU CHECK
# =====================================================

print("\n==============================================")
print("🖥️ GPU CHECK")
print("==============================================")

if not torch.cuda.is_available():

    print("❌ CUDA NOT AVAILABLE")
    print("❌ NVIDIA GPU not detected by PyTorch")
    print("Training stopped.")

    exit()

device = 0

gpu_name = torch.cuda.get_device_name(0)

gpu_memory = torch.cuda.get_device_properties(0).total_memory

gpu_memory_gb = gpu_memory / (1024 ** 3)


print("✅ CUDA Available")
print("✅ GPU:", gpu_name)
print(f"✅ GPU Memory: {gpu_memory_gb:.1f} GB")


# =====================================================
# PATHS
# =====================================================

DATASET_PATH = r"C:\Users\mohin\Desktop\ASAP\archive"

DATA_YAML = os.path.join(
    DATASET_PATH,
    "data.yaml"
)

MODEL_DIR = r"C:\Users\mohin\Desktop\ASAP\backend\models"

RUNS_DIR = r"C:\Users\mohin\Desktop\ASAP\backend\runs\pest"


# =====================================================
# CREATE DIRECTORIES
# =====================================================

os.makedirs(
    MODEL_DIR,
    exist_ok=True
)

os.makedirs(
    RUNS_DIR,
    exist_ok=True
)


# =====================================================
# DATASET CHECK
# =====================================================

print("\n==============================================")
print("📁 DATASET CHECK")
print("==============================================")


if not os.path.exists(DATASET_PATH):

    print("❌ Dataset folder not found:")
    print(DATASET_PATH)

    exit()


if not os.path.exists(DATA_YAML):

    print("❌ data.yaml not found:")
    print(DATA_YAML)

    exit()


print("✅ Dataset found:")
print(DATASET_PATH)

print("✅ data.yaml found:")
print(DATA_YAML)


# =====================================================
# CHECK TRAIN / VALID / TEST
# =====================================================

folders = [
    "train",
    "valid",
    "test"
]


for folder in folders:

    folder_path = os.path.join(
        DATASET_PATH,
        folder
    )

    images_path = os.path.join(
        folder_path,
        "images"
    )

    labels_path = os.path.join(
        folder_path,
        "labels"
    )


    if not os.path.exists(folder_path):

        print(
            f"❌ {folder} folder not found!"
        )

        exit()


    if not os.path.exists(images_path):

        print(
            f"❌ {folder}/images not found!"
        )

        exit()


    if not os.path.exists(labels_path):

        print(
            f"❌ {folder}/labels not found!"
        )

        exit()


    print(
        f"✅ {folder}: images + labels found"
    )


# =====================================================
# LOAD YOLO MODEL
# =====================================================

print("\n==============================================")
print("📦 LOADING YOLO11n")
print("==============================================")


try:

    model = YOLO(
        "yolo11n.pt"
    )

    print("✅ YOLO11n loaded")


except Exception as e:

    print("❌ YOLO model loading failed")
    print(e)

    exit()


# =====================================================
# TRAINING SETTINGS
# =====================================================

EPOCHS = 50

IMAGE_SIZE = 320

BATCH_SIZE = 4

WORKERS = 0

PATIENCE = 10


print("\n==============================================")
print("⚙️ TRAINING SETTINGS")
print("==============================================")

print("🐛 Model       :", "YOLO11n")
print("🔢 Epochs      :", EPOCHS)
print("🖼️ Image Size  :", IMAGE_SIZE)
print("📦 Batch       :", BATCH_SIZE)
print("🎯 Device      :", "RTX 2050")
print("💾 VRAM        :", f"{gpu_memory_gb:.1f} GB")
print("👷 Workers     :", WORKERS)
print("⏳ Patience    :", PATIENCE)


# =====================================================
# CLEAR GPU MEMORY
# =====================================================

try:

    torch.cuda.empty_cache()

except Exception:

    pass


# =====================================================
# START TRAINING
# =====================================================

print("\n==============================================")
print("🚀 GPU TRAINING STARTED")
print("==============================================")

print("🐛 Pest Detection Model Training...")
print("⚡ NVIDIA RTX 2050 is being used")
print("⏳ Please wait...")
print("==============================================")


try:

    results = model.train(

        data=DATA_YAML,

        epochs=EPOCHS,

        imgsz=IMAGE_SIZE,

        batch=BATCH_SIZE,

        patience=PATIENCE,

        project=RUNS_DIR,

        name="pest_training",

        exist_ok=True,

        pretrained=True,

        workers=WORKERS,

        device=device,

        amp=True,

        verbose=True

    )


except KeyboardInterrupt:

    print("\n")
    print("⚠️ Training stopped by user.")

    exit()


except Exception as e:

    print("\n==============================================")
    print("❌ TRAINING ERROR")
    print("==============================================")

    print(e)

    exit()


# =====================================================
# BEST MODEL PATH
# =====================================================

best_model = os.path.join(

    RUNS_DIR,

    "pest_training",

    "weights",

    "best.pt"

)


last_model = os.path.join(

    RUNS_DIR,

    "pest_training",

    "weights",

    "last.pt"

)


# =====================================================
# TRAINING RESULT
# =====================================================

print("\n==============================================")
print("🔍 CHECKING TRAINING RESULT")
print("==============================================")


if os.path.exists(best_model):

    print("✅ best.pt FOUND!")

    print("\n📁 Best Model:")
    print(best_model)


    # =================================================
    # COPY BEST MODEL
    # =================================================

    final_model = os.path.join(

        MODEL_DIR,

        "pest_model.pt"

    )


    try:

        shutil.copy2(

            best_model,

            final_model

        )

        print("\n==============================================")
        print("🎉 TRAINING COMPLETED")
        print("==============================================")

        print("🐛 Pest Detection Model Ready!")

        print("\n📁 Final Model:")
        print(final_model)


    except Exception as e:

        print("❌ Could not copy best.pt")
        print(e)


else:

    print("❌ best.pt NOT FOUND!")


    if os.path.exists(last_model):

        print("\n⚠️ last.pt exists:")
        print(last_model)

    else:

        print("\n❌ last.pt also not found.")


# =====================================================
# TRAINING DIRECTORY
# =====================================================

print("\n==============================================")
print("📊 TRAINING FILES")
print("==============================================")

print(
    "📁 Training results:"
)

print(
    os.path.join(
        RUNS_DIR,
        "pest_training"
    )
)


print(
    "\n📁 Weights:"
)

print(
    os.path.join(
        RUNS_DIR,
        "pest_training",
        "weights"
    )
)


if os.path.exists(best_model):

    print(
        "\n📁 Best model:"
    )

    print(
        best_model
    )


# =====================================================
# FINAL MESSAGE
# =====================================================

print("\n==============================================")
print("🌱 AI SMART AGRICULTURE PLATFORM")
print("🐛 PEST DETECTION")
print("🚀 GPU TRAINING")
print("==============================================")

print("\n✅ Process Finished!")




