// ======== FEED SCRIPT ========

document.addEventListener("DOMContentLoaded", () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  // Redirect if not logged in
  if (!currentUser && window.location.pathname.includes("feed.html")) {
    alert("Please log in first!");
    window.location.href = "login.html";
    return;
  }

  const feedContainer = document.getElementById("feedContainer");
  const createPostBtn = document.getElementById("createPostBtn");
  const newPostText = document.getElementById("newPostText");

  // --- Default 2 sample posts (NEVER saved to localStorage) ---
  const defaultPosts = [
    {
      id: "tungtung-post",
      username: "TungTungTungSahur143",
      content: "This post has 0% brainrot 🔥",
      time: "2h ago",
      likes: 3,
      comments: [
        { user: "user404", text: "W bro 🧠🔥" },
        { user: "user555", text: "No brainrot detected 😎" }
      ],
      profilePic: "../assets/tungtung.png"
    },
    {
      id: "cappucass-post",
      username: "CappucAss96",
      content: "Touch grass today 🌿",
      time: "4h ago",
      likes: 4,
      comments: [
        { user: "user777", text: "Brainrot-free since day 1 🤓" },
        { user: "user909", text: "TOUCH GRASS 😭💀" }
      ],
      profilePic: "../assets/cappucass.png"
    }
  ];

  // --- Load only user-created posts from storage ---
  let savedPosts = JSON.parse(localStorage.getItem("posts")) || [];

  // ✅ Remove any duplicates or default post copies that may have been saved accidentally
  savedPosts = savedPosts.filter(
    p =>
      p.id !== "tungtung-post" &&
      p.id !== "cappucass-post" &&
      p.username !== "TungTungTungSahur143" &&
      p.username !== "CappucAss96"
  );

  // ✅ Remove accidental duplicates (same username + content + timestamp)
  const uniquePosts = [];
  const seenKeys = new Set();
  for (const post of savedPosts) {
    const key = post.username + post.content + post.time;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      uniquePosts.push(post);
    }
  }

  // Combine final list (default posts always first)
  let posts = [...defaultPosts, ...uniquePosts];

  // --- Render feed ---
  function renderFeed() {
    feedContainer.innerHTML = "";
    posts.forEach((post, index) => renderPost(post, index));
  }

  // --- Render a single post ---
  function renderPost(post, index) {
    const postEl = document.createElement("div");
    postEl.classList.add("post");

    // ✅ Only show delete button for your own posts
    const canDelete = currentUser && post.username === currentUser.username;

    postEl.innerHTML = `
      <div class="post-header">
        <div class="post-user">
          <img src="${post.profilePic || '../assets/default.png'}"
               alt="Profile picture"
               style="width:45px; height:45px; border-radius:50%; border:2px solid #f5b342; object-fit:cover;">
          <div>
            <h4>@${post.username}</h4>
            <div class="post-time">${post.time || "Just now"}</div>
          </div>
        </div>
        ${canDelete ? `<button class="delete-btn" data-index="${index}" title="Delete this post">🗑️</button>` : ""}
      </div>

      <p>${post.content}</p>

      <div class="post-actions">
        <span class="action-btn like-btn" data-index="${index}">❤️ ${post.likes || 0}</span>
        <span class="action-btn share-btn" data-index="${index}">🔗 Share</span>
      </div>

      <div class="comments">
        ${(post.comments || [])
          .map(c => `<div class="comment"><b>@${c.user}:</b> ${c.text}</div>`)
          .join("")}
      </div>

      <div class="add-comment">
        <input type="text" placeholder="Add a comment..." class="comment-input">
        <button class="comment-btn" data-index="${index}">Post</button>
      </div>
    `;

    feedContainer.appendChild(postEl);
  }

  renderFeed();

  // --- Create new post ---
  createPostBtn.addEventListener("click", () => {
    const text = newPostText.value.trim();
    if (!text) return alert("Please type something!");

    const newPost = {
      id: Date.now().toString(),
      username: currentUser.username,
      content: text,
      time: new Date().toLocaleString(),
      likes: 0,
      comments: [],
      profilePic: "../assets/allenkalbo.png"
    };

    posts.unshift(newPost);

    // Save only user posts, not default ones
    const userPostsToSave = posts.filter(
      p => p.username !== "TungTungTungSahur143" && p.username !== "CappucAss96"
    );

    localStorage.setItem("posts", JSON.stringify(userPostsToSave));

    newPostText.value = "";
    renderFeed();
  });

  // --- Handle like/share/comment/delete ---
  feedContainer.addEventListener("click", e => {
    const likeBtn = e.target.closest(".like-btn");
    const shareBtn = e.target.closest(".share-btn");
    const commentBtn = e.target.closest(".comment-btn");
    const deleteBtn = e.target.closest(".delete-btn");

    // LIKE
    if (likeBtn) {
      const index = likeBtn.dataset.index;
      posts[index].likes = (posts[index].likes || 0) + 1;
      renderFeed();
      return;
    }

    // SHARE
    if (shareBtn) {
      const index = shareBtn.dataset.index;
      alert(`Shared post by @${posts[index].username}!`);
      return;
    }

    // COMMENT
    if (commentBtn) {
      const index = commentBtn.dataset.index;
      const commentInput = commentBtn.previousElementSibling;
      const text = commentInput.value.trim();
      if (!text) return;

      posts[index].comments.push({ user: currentUser.username, text });
      commentInput.value = "";

      const userPostsToSave = posts.filter(
        p => p.username !== "TungTungTungSahur143" && p.username !== "CappucAss96"
      );
      localStorage.setItem("posts", JSON.stringify(userPostsToSave));

      renderFeed();
      return;
    }

    // 🗑️ DELETE
    if (deleteBtn) {
      const index = deleteBtn.dataset.index;
      const post = posts[index];

      if (post.username !== currentUser.username) {
        alert("You can only delete your own posts!");
        return;
      }

      const confirmDelete = confirm("Are you sure you want to delete this post?");
      if (!confirmDelete) return;

      // Remove from posts array
      posts.splice(index, 1);

      // Save updated list (excluding demo posts)
      const userPostsToSave = posts.filter(
        p => p.username !== "TungTungTungSahur143" && p.username !== "CappucAss96"
      );
      localStorage.setItem("posts", JSON.stringify(userPostsToSave));

      renderFeed();
      return;
    }
  });
});

// ======== LOGOUT FUNCTION ========
function logoutUser() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}
