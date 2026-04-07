if(NOT TARGET hermes-engine::libhermes)
add_library(hermes-engine::libhermes SHARED IMPORTED)
set_target_properties(hermes-engine::libhermes PROPERTIES
    IMPORTED_LOCATION "/Users/honguyen/.gradle/caches/8.13/transforms/c41d031bb6b841c8be57ee04406427ff/transformed/jetified-hermes-android-0.79.4-debug/prefab/modules/libhermes/libs/android.arm64-v8a/libhermes.so"
    INTERFACE_INCLUDE_DIRECTORIES "/Users/honguyen/.gradle/caches/8.13/transforms/c41d031bb6b841c8be57ee04406427ff/transformed/jetified-hermes-android-0.79.4-debug/prefab/modules/libhermes/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

