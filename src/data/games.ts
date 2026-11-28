function game(id: string, title: string) {
  return { id, title, playUrl: `/play/?game=${id}`, previewUrl: `/play/${id}/index.html?preview=1` };
}

export const games = {
  cream: game("quan-jiao-jin-qu", "全搅进去"),
  phonecase: game("quan-ji-shang-qu", "全挤上去"),
};
