document.addEventListener("DOMContentLoaded", function(event) {
    resetBody();

    setInterval(async () => {
        const a = document.createElement('div');
        a.className = 'a';
        document.body.appendChild(a);

        const count = Array.from(document.querySelectorAll('.a')).length;

        if (count >= 20) {
            resetBody();
        }
    }, 200);
});


function resetBody() {
    document.body.innerHTML = '<img src="./img/loading.png" alt="loading"/>';
}
