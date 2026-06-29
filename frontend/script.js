const API_URL = "http://localhost:5000/api/auth";

// Register
const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const username = document.getElementById("username").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const response = await fetch(API_URL + "/register", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                email,
                password
            })

        });

        const data = await response.json();

        alert(data.message);

        if (response.ok) {
            window.location = "login.html";
        }

    });

}


// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;

        const response = await fetch(API_URL + "/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })

        });

        const data = await response.json();

        if (response.ok) {

            localStorage.setItem("token", data.token);

            localStorage.setItem("user", JSON.stringify(data.user));

            alert("Login Successful");

            window.location = "index.html";

        } else {

            alert(data.message);

        }

    });

}
// Home Page

const welcomeUser = document.getElementById("welcomeUser");

if(welcomeUser){

const user = JSON.parse(localStorage.getItem("user"));

welcomeUser.innerHTML = `👋 Welcome back, ${user.username}!`;

document.getElementById("followersCount").innerText =
    "👥 Followers: " + user.followers;

}
const followBtn = document.getElementById("followBtn");

if (followBtn) {

    if (localStorage.getItem("following") === "true") {

        followBtn.innerText = "✔ Following";
        followBtn.style.background = "#16a34a";

    } else {

        followBtn.innerText = "➕ Follow";
        followBtn.style.background = "#2563eb";

    }

}

async function createPost() {

    const postInput = document.getElementById("postInput");

    if (postInput.value.trim() === "") {
        alert("Write something first!");
        return;
    }

    const user = JSON.parse(localStorage.getItem("user"));

    const response = await fetch("http://localhost:5000/api/posts", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            userId: user._id,
            username: user.username,
            content: postInput.value

        })

    });

    if(response.ok){

        alert("Post Created Successfully");

        location.reload();

    }else{

        alert("Failed to create post");

    }

}
function logout(){

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location = "login.html";

}
async function loadPosts() {

    const postsDiv = document.getElementById("posts");

    if (!postsDiv) return;

    const response = await fetch("http://localhost:5000/api/posts");

    const posts = await response.json();
    if(posts.length === 0){

    postsDiv.innerHTML = `
    <div class="post" style="text-align:center;padding:50px;">

        <h1 style="font-size:55px;">📭</h1>

        <h2>No Posts Yet</h2>

        <p style="color:gray;">
            Share your first post with your friends!
        </p>

    </div>
    `;

    return;

}
    const currentUser = JSON.parse(localStorage.getItem("user"));

const myPosts = posts.filter(post =>
    String(post.userId) === String(currentUser._id)
);

document.getElementById("postsCount").innerText =
    "📝 Posts: " + myPosts.length;

    postsDiv.innerHTML = "";

    posts.forEach(post => {

    const currentUser = JSON.parse(localStorage.getItem("user"));

    postsDiv.innerHTML += `
    <div class="post">

        <div class="postHeader">

            <div>

                <h3>👤 ${post.username.charAt(0).toUpperCase() + post.username.slice(1)}</h3>

                <small>
                    🕒 ${new Date(post.createdAt).toLocaleDateString()} •
                    ${new Date(post.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                    })}
                </small>

            </div>

        </div>

        <p style="margin-top:15px;line-height:1.8;color:#374151;">
            ${post.content.charAt(0).toUpperCase() + post.content.slice(1)}
        </p>

        <div class="postButtons">

            <button onclick="likePost('${post._id}')">
                ❤️ Like (${post.likes})
            </button>

            <button>
                💬 Comment
            </button>

            ${
                post.userId === currentUser._id
                ? `<button onclick="deletePost('${post._id}')">
                        🗑 Delete
                   </button>`
                : ""
            }

        </div>

    </div>
    `;

});
}


loadPosts();
async function likePost(id) {

    const response = await fetch(
        `http://localhost:5000/api/posts/like/${id}`,
        {
            method: "PUT"
        }
    );

    if (response.ok) {
        loadPosts();
    } else {
        alert("Failed to like post");
    }

}
async function followUser() {

    const btn = document.getElementById("followBtn");

let followers = parseInt(
    document.getElementById("followersCount")
        .innerText.replace("👥 Followers: ", "")
);

    let isFollowing = localStorage.getItem("following") === "true";

    if (!isFollowing) {

        followers++;

        document.getElementById("followersCount").innerText =
    "👥 Followers: " + followers;

        btn.innerText = "✔ Following";
        btn.style.background = "#16a34a";

        localStorage.setItem("following", "true");

    } else {

        followers--;

        if (followers < 0) followers = 0;

        document.getElementById("followersCount").innerText =
            "Followers: " + followers;

        btn.innerText = "➕ Follow";
        btn.style.background = "#2563eb";

        localStorage.setItem("following", "false");

    }

}
async function deletePost(id) {

    const confirmDelete = confirm("Are you sure you want to delete this post?");

    if (!confirmDelete) return;

    const response = await fetch(
        `http://localhost:5000/api/posts/${id}`,
        {
            method: "DELETE"
        }
    );

    if (response.ok) {

        alert("Post Deleted");

        loadPosts();

    } else {

        alert("Failed to delete post");

    }

}
const profileUsername = document.getElementById("profileUsername");

if(profileUsername){

const user = JSON.parse(localStorage.getItem("user"));

profileUsername.innerHTML=user.username;

profileEmail.innerHTML=user.email;

profileFollowers.innerHTML=user.followers;

loadMyPosts();

}


async function loadMyPosts(){

const user=JSON.parse(localStorage.getItem("user"));

const response=await fetch("http://localhost:5000/api/posts");

const posts=await response.json();

const myPosts=document.getElementById("myPosts");

let count=0;

myPosts.innerHTML="";

posts.forEach(post=>{

if(post.userId===user._id){

count++;

myPosts.innerHTML+=`

<div class="post">

<h3>👤 ${post.username}</h3>

<small>${new Date(post.createdAt).toLocaleDateString()}</small>



<p>❤️ ${post.likes} Likes</p>

</div>

`;

}

});

profilePosts.innerHTML=count;

}
