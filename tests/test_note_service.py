import unittest
import os
import shutil
from app.services.note_service import gen_short_code, slugify, organize_notes_by_folder, convert_obsidian_images

class TestNoteService(unittest.TestCase):
    def test_gen_short_code(self):
        """测试短码生成功能"""
        # 测试相同标题生成相同短码
        code1 = gen_short_code("测试笔记")
        code2 = gen_short_code("测试笔记")
        self.assertEqual(code1, code2)
        
        # 测试不同标题生成不同短码
        code3 = gen_short_code("另一个笔记")
        self.assertNotEqual(code1, code3)
        
    def test_slugify(self):
        """测试URL友好的标题转换"""
        # 测试英文标题（验证基本格式，忽略哈希后缀）
        result = slugify("Hello World")
        self.assertTrue(result.startswith("hello-world-"))
        self.assertEqual(len(result), len("hello-world") + 1 + 6)  # 基本slug + 连字符 + 6位哈希
        
        # 测试重复调用生成相同的结果
        self.assertEqual(slugify("Hello World"), slugify("Hello World"))
        
        # 测试中文标题
        result = slugify("你好世界")
        self.assertTrue(result.startswith("ni-hao-shi-jie-"))
        self.assertEqual(len(result.split('-')[-1]), 6)  # 验证6位哈希后缀
        
    def test_organize_notes_by_folder(self):
        """测试笔记文件夹组织功能"""
        notes = [
            {'title': '普通笔记', 'url': '/normal-note', 'isFolder': False},
            {'title': 'Projects/B/笔记1', 'url': '/project-b-note-1', 'isFolder': False},
            {'title': 'Projects/A/笔记10', 'url': '/project-a-note-10', 'isFolder': False},
            {'title': 'Projects/A/笔记2', 'url': '/project-a-note-2', 'isFolder': False},
            {'title': '首页', 'url': '/index', 'isFolder': False},
        ]
        
        tree = organize_notes_by_folder(notes)
        
        # 首页始终优先，文件夹排在普通笔记前
        self.assertEqual([node['title'] for node in tree], ['首页', 'Projects', '普通笔记'])
        
        self.assertFalse(tree[0]['isFolder'])
        self.assertEqual(tree[0]['path'], '首页')
        
        folder = tree[1]
        self.assertEqual(folder['title'], 'Projects')
        self.assertEqual(folder['path'], 'Projects')
        self.assertTrue(folder['isFolder'])
        self.assertEqual(len(folder['children']), 2)

        folder_a = folder['children'][0]
        self.assertEqual(folder_a['title'], 'A')
        self.assertEqual(folder_a['path'], 'Projects/A')
        self.assertTrue(folder_a['isFolder'])

        # 数字按自然顺序排序：2 在 10 前
        self.assertEqual([node['title'] for node in folder_a['children']], ['笔记2', '笔记10'])
        note = folder_a['children'][0]
        self.assertEqual(note['displayTitle'], '笔记2')
        self.assertEqual(note['path'], 'Projects/A/笔记2')
        self.assertEqual(note['url'], '/project-a-note-2')

    def test_organize_notes_handles_empty_titles(self):
        """测试空标题会落到 Untitled，避免生成空树节点"""
        tree = organize_notes_by_folder([
            {'title': ' / ', 'url': '/untitled', 'isFolder': False}
        ])

        self.assertEqual(len(tree), 1)
        self.assertEqual(tree[0]['title'], 'Untitled')
        self.assertEqual(tree[0]['displayTitle'], 'Untitled')
        self.assertEqual(tree[0]['path'], 'Untitled')

    def test_folder_titles_do_not_create_nested_urls(self):
        """测试标题中的路径只影响展示树，不影响扁平分享URL"""
        title = 'Projects/A/部署记录'
        slug = slugify(title)
        self.assertNotIn('/', slug)
        self.assertNotIn('\\', slug)

        tree = organize_notes_by_folder([
            {'title': title, 'url': f'/{slug}', 'isFolder': False}
        ])
        note = tree[0]['children'][0]['children'][0]
        self.assertEqual(note['title'], '部署记录')
        self.assertEqual(note['path'], title)
        self.assertEqual(note['url'], f'/{slug}')

    def test_convert_obsidian_images(self):
        """测试Obsidian格式图片链接转换功能"""
        note_id = "test123"
        
        # 测试基本格式转换
        content = "这是一张图片 ![[_resources/test.png]]"
        expected = "这是一张图片 <img src=\"/notes/test123/assets/test.png\" alt=\"图片\">"
        self.assertEqual(convert_obsidian_images(content, note_id), expected)
        
        # 测试多个图片链接
        content = """
        第一张图 ![[_resources/1.png]]
        第二张图 ![[_resources/2.jpg]]
        """
        expected = """
        第一张图 <img src="/notes/test123/assets/1.png" alt="图片">
        第二张图 <img src="/notes/test123/assets/2.jpg" alt="图片">
        """
        self.assertEqual(convert_obsidian_images(content, note_id), expected)
        
        # 清理测试创建的资源目录
        test_assets_path = 'static/notes/test123'
        if os.path.exists(test_assets_path):
            shutil.rmtree(test_assets_path)

if __name__ == '__main__':
    unittest.main()
