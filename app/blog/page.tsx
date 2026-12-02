import {Post} from "@/app/types/post";
import Link from "next/link";
import PageTitle from "@/app/components/pageTitle";
import NewPostLink from "@/app/components/newPostLink";
import PostList from "@/app/components/postList";

export default async function Blog() {
    try {
        // get api domain from .env ; ! at the end is just a null check
        const apiDomain: string = process.env.NEXT_PUBLIC_API_DOMAIN!;

        // fetch blog data from external api
        const data: Response = await fetch(`${apiDomain}/posts`);

        // fetch doesn't crash but gets no data
        if (!data.ok) throw new Error();

        // convert api data to an array of Post objects
        const posts: Post[] = await data.json();

        return (
            <main>
                <PageTitle title="Blog" />
                <h1>Blog</h1>
                <NewPostLink />
                <PostList posts={posts} />
            </main>
        );
    }
    catch (error: unknown) {
        return (
            <main>
                <h1 className="error">Error: Could Not Fetch Blog Posts</h1>
            </main>
        );
    }
}