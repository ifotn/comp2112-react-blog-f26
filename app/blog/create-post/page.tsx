'use client';

import PageTitle from "@/app/components/pageTitle";
import { useForm, Controller } from "react-hook-form";
import { Post } from "@/app/types/post";
import { useRouter } from "next/navigation";
import SimpleWysiwyg from "react-simple-wysiwyg";
import { useSessionCounter } from "@/app/context/globalContext";
import { useState } from "react";

interface PostFormData {
    title: string;
    content: string;
}

// event handler for rte to update value user has entered for blog post content
interface SimpleWysiwygChangeEvent {
    target: {
        value: string;
    }
}

export default function CreatePost() {
    const [err, setErr] = useState<string>('');

    // used for redirecting after save
    const router = useRouter();

    // get username from global context
    const { username } = useSessionCounter();

    // make page private - if no global context username var, redirect to login
    if (!username) {
        // commented to remove error: router.push('/auth/login');
        window.location.href = '/auth/login';  // plan js redirect instead
        return;
    }

    // set up react-hook-form
    const { register, control, handleSubmit, formState: { errors, isSubmitSuccessful }} = useForm<PostFormData>({
        defaultValues: {
            title: '',
            content: ''
        }
    });

    const onSubmit = async (data: PostFormData) => {
        console.log(`Submitted: `, data);

        try {
            // try making new blog post at external api
            const payload = {
                title: data.title,
                content: data.content,
                author: username // get username from global context
            };

            // get api domain from .env ; ! at the end is just a null check
            const apiDomain: string = process.env.NEXT_PUBLIC_API_DOMAIN!;

            // call api using POST
            const response: Response = await fetch(`${apiDomain}/posts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload),
                credentials: 'include' // include cookies w/jwt
            });

            // hopefully we get a success response
            const apiResponse: Post = await response.json();
            console.log(apiResponse);


            router.push("/blog");
        }
        catch (error: unknown) {
            setErr('Error: Could Not Save Blog Post');
        }
    }

    return (
        <main>
            <h1>Create New Blog Post</h1>
            <PageTitle title="Create New Blog Post" />
            {err && <h2 className="error">{err}</h2> }
            <form onSubmit={handleSubmit(onSubmit)}>
                <fieldset>
                    <label htmlFor="title">Title: *</label>
                    <input {...register("title", { required: "Title is required"})} />
                    {errors.title && <span className="error">{errors.title.message}</span>}
                </fieldset>
                <fieldset>
                    <label htmlFor="content">Content: *</label>
                    {/*<textarea {...register("content", { required: "Content is required"})}></textarea>*/}
                    <Controller name="content" control={control} rules={{ required: "Content is required" }}
                                render={({ field }) => (
                                    <SimpleWysiwyg className="rte" value={field.value}
                                                   onChange={(e) => field.onChange(e.target.value)} />
                                )} />
                    {errors.content && <span className="error">{errors.content.message}</span>}
                </fieldset>
                <button>Save</button>
                {isSubmitSuccessful && <p className="success">Post Created</p>}
            </form>
        </main>
    )
}