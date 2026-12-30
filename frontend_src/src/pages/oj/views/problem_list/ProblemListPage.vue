<template>
  <div class="oj-pl-page" id="oj-pl-page">
    <div id="oj-pl-view"><div class="pl-msg">题单加载中…</div></div>
  </div>
</template>

<script>
  /*
   * 题单页面壳：路由、菜单高亮、标题由 Vue 管理；
   * 具体渲染由题单脚本通过 window.__ojPlEnter/__ojPlLeave/__ojPlNav 协作完成。
   */
  export default {
    name: 'ProblemListPage',
    mounted () {
      window.__ojPlNav = (path) => {
        this.$router.push(path)
      }
      window.__ojPlSetTitle = (title) => {
        this.$store.dispatch('changeDomTitle', {title: title})
      }
      this.enter()
      this.fixTitle()
    },
    watch: {
      '$route': 'enter',
      'siteName': 'fixTitle'
    },
    beforeDestroy () {
      window.__ojPlNav = null
      window.__ojPlSetTitle = null
      if (window.__ojPlLeave) window.__ojPlLeave()
    },
    computed: {
      siteName () {
        return this.$store.state.website.website_name_shortcut
      }
    },
    methods: {
      enter () {
        var id = this.$route.params.listID
        if (window.__ojPlEnter) {
          window.__ojPlEnter(id ? Number(id) : null)
        }
      },
      fixTitle () {
        if (this.siteName) {
          this.$store.dispatch('changeDomTitle')
        }
      }
    }
  }
</script>

<style lang="less" scoped>
  .oj-pl-page {
    width: 100%;
    min-height: calc(100vh - 120px);
  }
</style>
