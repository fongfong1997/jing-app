import SwiftUI

@main
struct MirrorLakeBookApp: App {
    @StateObject private var store = FortuneStore()

    var body: some Scene {
        WindowGroup {
            RootTabView()
                .environmentObject(store)
        }
    }
}
