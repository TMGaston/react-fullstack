import { useState } from "react";
import { useLoaderData, useParams } from "react-router-dom";
import articles from "./article-content";
import axios from 'axios';
import CommentsList from "../CommentsList";
import AddCommentForm from "../AddCommentForm";
import useUser from "./useUser";

export default function ArticlePage() {
  const { upvotes: initialUpvotes, comments: initialComments } = useLoaderData();
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const { name } = useParams();
  const [comments, setComments] = useState(initialComments);

  const { isLoading, user } = useUser();
  
  const article = articles.find(a => a.name === name);

  if (!article) {
    return <h1>Article not found</h1>;
  }

  async function onUpvoteClicked(){

    const token = user && await user.getIdToken()
    const headers = token ? { authtoken: token } : {}
    const response = await axios.post('http://localhost:8000/api/articles/' + name + '/upvote', null, { headers })
    const updatedArticleData = response.data
    setUpvotes(updatedArticleData.upvotes)
  }

  async function onAddComment( { nameText, commentText } ){

    const token = user && await user.getIdToken()
    const headers = token ? { authtoken: token } : {}
    const response = await axios.post('http://localhost:8000/api/articles/' + name + '/comments', {
      postedBy: nameText,
      text: commentText,
    }, { headers })
    const updatedArticleData = response.data
    setComments(updatedArticleData.comments)
  }

  return (
    <>
      <h1>{article.title}</h1>
      {user && <button onClick={onUpvoteClicked}>Upvote</button>}
      <p>This article has {upvotes} upvotes!</p>
      {article.content.map(p => <p key={p}>{p}</p>)}
      {user
        ? <AddCommentForm onAddComment = { onAddComment } />
        : <p>Login to add a comment</p>}
      <CommentsList comments={ comments } />
    </>
  );
}

export async function loader({ params }) {
  const response = await axios.get('http://localhost:8000/api/articles/' + params.name)
  const {upvotes, comments} = response.data
  return {upvotes, comments}

}