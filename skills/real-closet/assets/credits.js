// Both the demo and the offline wardrobe use the same credit line.
document.querySelector(".closet").insertAdjacentHTML("beforeend", `
  <footer lang="zh-CN">
    本页由
    <a href="https://c.aoao.ai/" target="_blank" rel="noopener noreferrer"
       title="前往 Jiaran 的主页，查看更多项目">Jiaran</a>
    的开源项目
    <a href="https://github.com/Jiaranbb/real-closet" target="_blank" rel="noopener noreferrer"
       title="在 GitHub 上查看 Real Closet">Real Closet</a>
    生成
  </footer>`);
