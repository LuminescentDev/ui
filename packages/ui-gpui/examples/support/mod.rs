use gpui::{
    Bounds, Context, Pixels, QuitMode, Size, Task, Window, WindowBounds, WindowOptions, prelude::*,
};
use gpui_platform::application;
use luminescent_ui_gpui::Root;
use std::{cell::Cell, process::ExitCode, rc::Rc};

/// Host a single example window and return an error if it cannot be shown.
pub fn run<V: Render + 'static>(
    size: Size<Pixels>,
    build: impl FnOnce(&mut Window, &mut Context<V>) -> V + 'static,
) -> ExitCode {
    let status = Rc::new(Cell::new(ExitCode::SUCCESS));
    let exit = status.clone();
    application()
        .with_quit_mode(QuitMode::LastWindowClosed)
        .run(move |cx| {
            luminescent_ui_gpui::init(cx);
            let opening = if cfg!(target_os = "linux") && cx.graphical_environment().is_none() {
                // A headless GPUI window has no way for the user to close it.
                Task::ready(Err(std::io::Error::other(
                    "No graphical display is available",
                )
                .into()))
            } else {
                let bounds = Bounds::centered(None, size, cx);
                cx.open_window(
                    WindowOptions {
                        window_bounds: Some(WindowBounds::Windowed(bounds)),
                        ..Default::default()
                    },
                    move |window, cx| {
                        window.set_window_title("Luminescent UI");
                        let view = cx.new(|cx| build(window, cx));
                        cx.new(|cx| Root::new(view, window, cx))
                    },
                )
            };
            cx.spawn(async move |cx| match opening.await {
                Ok(_) => cx.update(|cx| cx.activate(true)),
                Err(error) => {
                    eprintln!("Could not open the example window: {error:#}");
                    exit.set(ExitCode::FAILURE);
                    cx.update(|cx| cx.quit());
                }
            })
            .detach();
        });
    status.get()
}
