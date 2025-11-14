var PostsBtn = document.getElementById("posts-btn");
var ClearBtn = document.getElementById("clear-btn");
var PostsContainer = document.getElementById("posts-container");
var LoadingElement = document.getElementById("loading");
var ErrorMessage = document.getElementById("error-message");
var ErrorText = document.getElementById("error-text");
var EmptyState = document.getElementById("empty-state");

if (PostsBtn) {
    PostsBtn.addEventListener("click", function() {
        showLoading();
        hideError();
        hideEmptyState();
        
        PostsBtn.disabled = true;
        document.querySelector('.btn-text').style.display = 'none';
        document.querySelector('.btn-loader').style.display = 'block';
        
        var ourRequest = new XMLHttpRequest();
        ourRequest.open('GET', 'http://localhost/wp-rest/wp-json/wp/v2/posts?order=asc');
        
        ourRequest.onload = function() {
            hideLoading();
            PostsBtn.disabled = false;
            document.querySelector('.btn-text').style.display = 'block';
            document.querySelector('.btn-loader').style.display = 'none';
            
            if (ourRequest.status >= 200 && ourRequest.status < 400) {
                var data = JSON.parse(ourRequest.responseText);
                
                if (data.length === 0) {
                    showError('No posts found. The WordPress site may not have any published posts.');
                } else {
                    createHTML(data);
                    ClearBtn.style.display = 'inline-flex';
                }
            } else {
                showError('We connected to the server, but it returned an error. Status: ' + ourRequest.status);
            }
        };

        ourRequest.onerror = function() {
            hideLoading();
            PostsBtn.disabled = false;
            document.querySelector('.btn-text').style.display = 'block';
            document.querySelector('.btn-loader').style.display = 'none';
            showError('Connection error. Please check if the WordPress REST API endpoint is accessible.');
        };

        ourRequest.send();
    });
}

if (ClearBtn) {
    ClearBtn.addEventListener("click", function() {
        PostsContainer.innerHTML = '';
        ClearBtn.style.display = 'none';
        showEmptyState();
    });
}

function createHTML(postsData) {
    var ourHTMLString = '';
    
    for (var i = 0; i < postsData.length; i++) {
        var post = postsData[i];
        var postDate = new Date(post.date);
        var formattedDate = postDate.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        ourHTMLString += '<article class="post-card" style="animation-delay: ' + (i * 0.1) + 's">';
        ourHTMLString += '<h2>' + post.title.rendered + '</h2>';
        
        ourHTMLString += '<div class="post-meta">';
        ourHTMLString += '<span class="post-meta-item">📅 ' + formattedDate + '</span>';
        if (post.author) {
            ourHTMLString += '<span class="post-meta-item">✍️ Author ID: ' + post.author + '</span>';
        }
        ourHTMLString += '</div>';
        
        ourHTMLString += '<div class="post-content">' + post.content.rendered + '</div>';
        ourHTMLString += '</article>';
    }

    PostsContainer.innerHTML = ourHTMLString;
}

function showLoading() {
    LoadingElement.style.display = 'block';
    PostsContainer.innerHTML = '';
}

function hideLoading() {
    LoadingElement.style.display = 'none';
}

function showError(message) {
    ErrorText.textContent = message;
    ErrorMessage.style.display = 'block';
    PostsContainer.innerHTML = '';
}

function hideError() {
    ErrorMessage.style.display = 'none';
}

function showEmptyState() {
    EmptyState.style.display = 'block';
}

function hideEmptyState() {
    EmptyState.style.display = 'none';
}
