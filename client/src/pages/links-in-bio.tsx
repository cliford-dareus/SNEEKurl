import { useParams } from "react-router-dom";
import { useGetPageQuery } from "../app/services/page";
import EditorProvider from "../hooks/use-editor";
import PageEditor from "../components/editor";

const LinksInBio = () => {
  const { slug } = useParams();
  const { data, isLoading, isError } = useGetPageQuery(
    { id: slug },
    { skip: !slug }
  );

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-7 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      </div>
    );
  }

  if (!data || isError || !slug) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center">
        <div>
          <p className="text-base font-semibold text-foreground">
            Page not found
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            This link-in-bio page does not exist or is private.
          </p>
        </div>
      </div>
    );
  }

  return (
    <EditorProvider pageId={data._id} pageDetails={data}>
      <div className="flex min-h-screen justify-center bg-muted/30 sm:py-8">
        <div className="h-screen w-full overflow-hidden bg-background sm:h-[calc(100vh-4rem)] sm:max-w-md sm:rounded-2xl sm:border sm:border-border sm:shadow-sm">
          <PageEditor pageId={slug} liveMode />
        </div>
      </div>
    </EditorProvider>
  );
};

export default LinksInBio;
