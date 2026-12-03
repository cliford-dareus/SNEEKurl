import { Link, useParams } from "react-router-dom";
import { useGetPageQuery } from "../app/services/page";
import EditorProvider from "../hooks/use-editor";
import PageEditor from "../components/editor";
import EditorSidebar from "../components/editor/editor-components/editor-ui/editor-sidebar/editor-sidebar";
import EditorTopbar from "../components/editor/editor-components/editor-ui/editor-topbar";
import { Button } from "../components/ui/button";

const ManagePage = () => {
  const { id } = useParams();
  const { data, isLoading, isError } = useGetPageQuery({ id });

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-140px)] items-center justify-center rounded-xl border border-border bg-card">
        <div className="flex flex-col items-center gap-3">
          <div className="size-7 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          <p className="text-sm text-muted-foreground">Loading editor...</p>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex h-[calc(100vh-140px)] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm font-medium text-foreground">
          Unable to load page
        </p>
        <p className="text-xs text-muted-foreground">
          This page could not be found or you do not have access to edit it.
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link to="/pages">Back to pages</Link>
        </Button>
      </div>
    );
  }

  return (
    <EditorProvider pageId={data.slug} pageDetails={data}>
      <div className="flex flex-col gap-4">
        <EditorTopbar title={data.title} slug={data.slug} />

        <div className="flex flex-col gap-4 lg:h-[calc(100vh-176px)] lg:flex-row">
          {/* Canvas */}
          <div className="flex flex-1 items-center justify-center overflow-auto rounded-xl border border-border bg-muted/25 p-4 sm:p-6 [background-image:radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]">
            <div className="relative flex h-[660px] w-full max-w-[375px] shrink-0 flex-col overflow-hidden rounded-[36px] border-[8px] border-zinc-900 bg-background shadow-xl dark:border-zinc-800">
              <div className="pointer-events-none absolute left-1/2 top-2 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-zinc-900 dark:bg-zinc-800" />
              <div className="flex-1 overflow-hidden">
                <PageEditor pageId={data.slug} />
              </div>
            </div>
          </div>

          {/* Inspector */}
          <div className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card p-3.5 lg:w-[320px]">
            <EditorSidebar />
          </div>
        </div>
      </div>
    </EditorProvider>
  );
};

export default ManagePage;
