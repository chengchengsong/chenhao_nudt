# 陈浩教授学术主页

中文入口在 `index.html`，英文入口在 `en.html`。两页均可直接打开，图像、字体与交互不依赖站外服务。正文与论文在 HTML 内，论文题名、DOI、ORCID、ResearchGate 及邮箱按需跳转。

## 维护

- 在 `news.json` 顶部按月添加动态。填写 `date`（YYYY-MM）、`doi`、`zh` 和 `en`。收录在论文列表中的成果自动匹配刊会，其他条目需填写 `venue`。首页展示最新四条，全部动态按时间倒序排列。

- 修改 `build.cjs` 内的双语简介、研究方向、著作及荣誉。替换照片时使用 `assets/hao-chen.jpg`。
- 代表论文由 `publications.json` 的 `selected` 数字指定展示顺序，数字越小越靠前。新增普通论文不用填写该字段。`corresponding: true` 仅用于已核实的陈浩通讯作者论文。其他论文可展开查看，检索覆盖所有条目。
- 在 `publications.json` 按照原字段增加论文，按发表时间倒序排列。用英文长横线 “–” 连接页码。作者数组中使用完整姓名 Hao Chen 以便加粗。文章编号和页码将分别导出。
- 用 Node.js 运行 `node package.cjs`，生成两份静态页面，校验站内链接，并导出到 `out/chenhao_nudt/`。无须安装依赖。在部署包内直接编辑 HTML 也可以，下一次从源项目构建时会重新生成。
- 打包时仅包含 `out/chenhao_nudt/` 内的文件。该目录使用平铺的相对路径，可部署在项目子目录或独立站点根目录。

## GitHub Pages

将部署包解压，保持 `index.html`、`en.html`、样式、脚本和图片同级。将全部部署文件放入目标仓库的 main 分支根目录，在 Settings → Pages 选择 Deploy from a branch，分支选 main，目录选 / (root)。部署后分别访问根页面和 en.html，并检查切换语言、动态归档、论文搜索、年份筛选和引用下载。

目前计划使用项目页 `https://chengchengsong.github.io/chenhao_nudt/`。正式迁移时应先确认陈老师的 GitHub 用户名或组织名，根站点仓库名须为 `<owner>.github.io`。两个版本均允许索引。迁移后可在预览页设置指向正式站点的规范 URL 或跳转，以免两套页面重复收录。

## 资料

陈老师的职称、项目和论文专利等数量来自提供的简介，未以平台动态统计替换。工作邮箱见[南京大学学报](https://jns.nju.edu.cn/EN/abstract/article/0469-5097/1591)。论文和著作按原始语言保留书目题名，页面内含来源链接。

- [ResearchGate](https://www.researchgate.net/profile/Hao-Chen-349)
- [实验室与成员](https://www.researchgate.net/lab/Laboratory-of-Spatial-Information-System-and-Spatiotemporal-Big-Data-Ning-Jing)
- [博士学位与研究方向（见作者简介）](https://doi.org/10.1080/10095020.2026.2739192)
- [ORCID](https://orcid.org/0000-0002-7880-3394)
- [学院英文名称](https://english.nudt.edu.cn/nav/Academics/CollegesandInstitutes/e62aabfef5404bba97d22cb1ae30b15a.htm)
- [研究方向](https://www.sys-ele.com/CN/Y2024/V46/I11/3744)

照片来自用户提供的原始 JPG。页首地球以 Natural Earth 数据绘制，连线及地理标记仅供装饰。研究方向的三幅场景为生成式示意配图，未用于展示实测结果。
