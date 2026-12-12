import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./Blog.css";
import axios from "axios";
import { Link } from "react-router-dom";

const AuthorBlogs = () => {
  const { author_id } = useParams();
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    getBlogs();
  }, [author_id]);

  const getBlogs = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3000/api/blogs/viewblogs/authors/${author_id}`
      );
      console.log(response.data);
      setBlogs(response.data);
    } catch (error) {
      console.error("Error fetching blogs:", error);
    }
  };

  // Handle Like button click
  const handleLike = async (blog_id) => {
    try {
      const response = await axios.post(
        `http://localhost:3000/api/blogs/like/${blog_id}`
      );
      console.log(response.data.message);
      // Optionally, refetch or update the blogs to reflect the new like count
      getBlogs();
    } catch (error) {
      console.error("Error liking the blog:", error);
    }
  };

  return (
    <>
      <section className="blogs">
        <h1>Blogs by {blogs[0]?.author_name || "Author"}</h1>
        <div className="blogs-cards">
          {blogs.map((blog) => (
            <div className="blog-card" key={blog.blog_id}>
              <h2>{blog.title}</h2>
              <p>{blog.content.slice(0, 100)}...</p>
              <p>
                <strong>Category:</strong> {blog.category_name}
              </p>

              <div className="buttons">
                <Link to={`/viewblogs/${blog.blog_id}`}>
                  <button>Read More</button>
                </Link>
                <button onClick={() => handleLike(blog.blog_id)}>Like</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

export default AuthorBlogs;
